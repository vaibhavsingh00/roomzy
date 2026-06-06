import { Types } from "mongoose";
import { env } from "../config/env.js";
import { ContactUnlock } from "../models/ContactUnlock.js";
import { Listing } from "../models/Listing.js";
import { User, IUser } from "../models/User.js";
import { Payment } from "../models/Payment.js";
import { ApiError } from "../utils/apiError.js";
import { maskPhone, maskWhatsApp } from "../utils/maskContact.js";
import {
  canUseSubscriptionUnlock,
  getActiveSeekerPlan,
} from "./subscriptionService.js";
import { SEEKER_PLANS } from "../constants/plans.js";
import { incrementOwnerMetric } from "./analyticsService.js";
import { createNotification } from "./notificationService.js";

export async function getUnlockStatus(userId: string, listingId: string) {
  const existing = await ContactUnlock.findOne({ userId, listingId });
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  return {
    unlocked: !!existing,
    freeTrial: {
      totalGranted: user.freeTrial.totalGranted,
      used: user.freeTrial.used,
      remaining: user.freeTrial.remaining,
      expiryDate: user.freeTrial.expiryDate,
      expired: user.freeTrial.expiryDate < new Date(),
    },
    subscription: {
      planId: getActiveSeekerPlan(user),
      unlocksUsedThisPeriod: user.seekerSubscription.unlocksUsedThisPeriod,
    },
    contactUnlockFeePaise: env.CONTACT_UNLOCK_FEE_PAISE,
  };
}

export async function getMaskedContact(listingId: string) {
  const listing = await Listing.findById(listingId).select("+ownerPhone +ownerWhatsApp");
  if (!listing || !listing.isActive) {
    throw new ApiError(404, "Listing not found");
  }

  return {
    listingId: listing._id,
    maskedPhone: maskPhone(listing.ownerPhone),
    maskedWhatsApp: maskWhatsApp(listing.ownerWhatsApp),
  };
}

export async function getRevealedContact(userId: string, listingId: string) {
  const unlock = await ContactUnlock.findOne({ userId, listingId });
  if (!unlock) {
    throw new ApiError(403, "Contact not unlocked");
  }

  const listing = await Listing.findById(listingId).select("+ownerPhone +ownerWhatsApp");
  if (!listing) throw new ApiError(404, "Listing not found");

  return {
    phone: listing.ownerPhone,
    whatsApp: listing.ownerWhatsApp,
    unlockedAt: unlock.unlockedAt,
    source: unlock.source,
  };
}

async function recordUnlock(
  user: IUser,
  listingId: Types.ObjectId,
  ownerId: Types.ObjectId,
  source: "free_trial" | "subscription" | "one_time_payment",
  paymentId?: Types.ObjectId
) {
  const unlock = await ContactUnlock.create({
    userId: user._id,
    listingId,
    ownerId,
    source,
    paymentId,
  });

  await incrementOwnerMetric(ownerId, "contactUnlockRequests");
  await createNotification(
    ownerId,
    "Contact unlocked",
    `${user.name} unlocked your contact for a listing.`,
    "contact_unlock",
    `/owner/listings`
  );

  return unlock;
}

export async function attemptUnlock(userId: string, listingId: string) {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const existing = await ContactUnlock.findOne({ userId, listingId });
  if (existing) {
    return { unlocked: true, requiresPayment: false, source: existing.source };
  }

  const listing = await Listing.findById(listingId).select("+ownerPhone +ownerWhatsApp");
  if (!listing || !listing.isActive) {
    throw new ApiError(404, "Listing not found");
  }

  const now = new Date();

  if (
    user.freeTrial.remaining > 0 &&
    user.freeTrial.expiryDate >= now
  ) {
    user.freeTrial.used += 1;
    user.freeTrial.remaining -= 1;
    await user.save();
    await recordUnlock(user, listing._id, listing.ownerId, "free_trial");
    return { unlocked: true, requiresPayment: false, source: "free_trial" as const };
  }

  if (canUseSubscriptionUnlock(user)) {
    const planId = getActiveSeekerPlan(user)!;
    const plan = SEEKER_PLANS[planId];
    if (!plan.unlimitedUnlocks) {
      user.seekerSubscription.unlocksUsedThisPeriod += 1;
      await user.save();
    }
    await recordUnlock(user, listing._id, listing.ownerId, "subscription");
    return { unlocked: true, requiresPayment: false, source: "subscription" as const };
  }

  const payment = await Payment.create({
    userId: user._id,
    amountPaise: env.CONTACT_UNLOCK_FEE_PAISE,
    purpose: "contact_unlock",
    referenceId: listing._id,
    referenceModel: "Listing",
    status: "created",
    metadata: { listingId: listing._id.toString() },
  });

  const { razorpay } = await import("../config/razorpay.js");
  const order = await razorpay.orders.create({
    amount: env.CONTACT_UNLOCK_FEE_PAISE,
    currency: "INR",
    receipt: `unlock_${payment._id}`,
    notes: {
      purpose: "contact_unlock",
      paymentId: payment._id.toString(),
      listingId: listing._id.toString(),
      userId: user._id.toString(),
    },
  });

  payment.razorpayOrderId = order.id;
  await payment.save();

  return {
    unlocked: false,
    requiresPayment: true,
    order: {
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      paymentId: payment._id.toString(),
    },
  };
}

export async function completeUnlockAfterPayment(paymentId: string) {
  const payment = await Payment.findById(paymentId);
  if (!payment || payment.purpose !== "contact_unlock" || payment.status !== "paid") {
    throw new ApiError(400, "Invalid payment for contact unlock");
  }

  const listingId = payment.referenceId;
  if (!listingId) throw new ApiError(400, "Missing listing reference");

  const user = await User.findById(payment.userId);
  if (!user) throw new ApiError(404, "User not found");

  const listing = await Listing.findById(listingId);
  if (!listing) throw new ApiError(404, "Listing not found");

  const existing = await ContactUnlock.findOne({
    userId: user._id,
    listingId: listing._id,
  });
  if (existing) return existing;

  return recordUnlock(
    user,
    listing._id,
    listing.ownerId,
    "one_time_payment",
    payment._id
  );
}

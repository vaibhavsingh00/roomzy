import crypto from "crypto";
import { env } from "../config/env.js";
import { razorpay, getRazorpayPlanId } from "../config/razorpay.js";
import { Payment } from "../models/Payment.js";
import { Transaction } from "../models/Transaction.js";
import { User } from "../models/User.js";
import { Subscription } from "../models/Subscription.js";
import { Booking } from "../models/Booking.js";
import { ApiError } from "../utils/apiError.js";
import { SEEKER_PLANS, OWNER_PLANS, SeekerPlanId, OwnerPlanId } from "../constants/plans.js";
import {
  applySeekerPlanFeatures,
  applyOwnerPlanFeatures,
} from "./subscriptionService.js";
import { completeUnlockAfterPayment } from "./contactUnlockService.js";
import { createNotification } from "./notificationService.js";

export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");
  return expected === signature;
}

export function verifyWebhookSignature(body: string, signature: string): boolean {
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(body)
    .digest("hex");
  return expected === signature;
}

export async function verifyAndCapturePayment(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
) {
  if (!verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)) {
    throw new ApiError(400, "Invalid payment signature");
  }

  const payment = await Payment.findOne({ razorpayOrderId });
  if (!payment) {
    throw new ApiError(404, "Payment record not found");
  }

  if (payment.status === "paid") {
    return { payment, alreadyProcessed: true };
  }

  const rpPayment = await razorpay.payments.fetch(razorpayPaymentId);
  if (rpPayment.status !== "captured" && rpPayment.status !== "authorized") {
    throw new ApiError(400, "Payment not successful");
  }

  if (Number(rpPayment.amount) !== payment.amountPaise) {
    throw new ApiError(400, "Payment amount mismatch");
  }

  payment.razorpayPaymentId = razorpayPaymentId;
  payment.razorpaySignature = razorpaySignature;
  payment.status = "paid";
  await payment.save();

  await Transaction.create({
    userId: payment.userId,
    paymentId: payment._id,
    type: "debit",
    amountPaise: payment.amountPaise,
    description: `Payment for ${payment.purpose}`,
    razorpayPaymentId,
    status: "completed",
  });

  if (payment.purpose === "contact_unlock") {
    await completeUnlockAfterPayment(payment._id.toString());
  }

  if (payment.purpose === "booking_advance" && payment.referenceId) {
    const booking = await Booking.findById(payment.referenceId);
    if (booking && booking.status === "pending") {
      booking.paymentId = payment._id;
      await booking.save();
    }
  }

  return { payment, alreadyProcessed: false };
}

export async function createBookingOrder(
  userId: string,
  bookingId: string,
  amountPaise: number
) {
  const booking = await Booking.findById(bookingId);
  if (!booking || booking.seekerId.toString() !== userId) {
    throw new ApiError(404, "Booking not found");
  }

  const payment = await Payment.create({
    userId,
    amountPaise,
    purpose: "booking_advance",
    referenceId: booking._id,
    referenceModel: "Booking",
    status: "created",
  });

  const order = await razorpay.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: `booking_${payment._id}`,
    notes: {
      purpose: "booking_advance",
      paymentId: payment._id.toString(),
      bookingId: booking._id.toString(),
    },
  });

  payment.razorpayOrderId = order.id;
  await payment.save();

  return { order, payment };
}

export async function createSeekerSubscription(userId: string, planId: SeekerPlanId) {
  const plan = SEEKER_PLANS[planId];
  const razorpayPlanId = getRazorpayPlanId("seeker", planId);
  if (!razorpayPlanId) {
    throw new ApiError(500, `Razorpay plan not configured for ${planId}`);
  }

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const sub = await razorpay.subscriptions.create({
    plan_id: razorpayPlanId,
    total_count: 120,
    customer_notify: 1,
    notes: { userId, planId, type: "seeker" },
  });

  await Subscription.create({
    userId: user._id,
    type: "seeker",
    planId,
    razorpaySubscriptionId: sub.id,
    razorpayPlanId,
    status: sub.status,
    amountPaise: plan.pricePaise,
    currentStart: sub.current_start ? new Date(sub.current_start * 1000) : new Date(),
    currentEnd: sub.current_end ? new Date(sub.current_end * 1000) : new Date(),
  });

  return sub;
}

export async function createOwnerSubscription(userId: string, planId: OwnerPlanId) {
  if (planId === "free") throw new ApiError(400, "Cannot subscribe to free plan");

  const plan = OWNER_PLANS[planId];
  const razorpayPlanId = getRazorpayPlanId("owner", planId);
  if (!razorpayPlanId) {
    throw new ApiError(500, `Razorpay plan not configured for ${planId}`);
  }

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const sub = await razorpay.subscriptions.create({
    plan_id: razorpayPlanId,
    total_count: 120,
    customer_notify: 1,
    notes: { userId, planId, type: "owner" },
  });

  await Subscription.create({
    userId: user._id,
    type: "owner",
    planId,
    razorpaySubscriptionId: sub.id,
    razorpayPlanId,
    status: sub.status,
    amountPaise: plan.pricePaise,
    currentStart: sub.current_start ? new Date(sub.current_start * 1000) : new Date(),
    currentEnd: sub.current_end ? new Date(sub.current_end * 1000) : new Date(),
  });

  return sub;
}

export async function cancelSubscription(userId: string, subscriptionId: string) {
  const record = await Subscription.findOne({
    userId,
    razorpaySubscriptionId: subscriptionId,
  });
  if (!record) throw new ApiError(404, "Subscription not found");

  await razorpay.subscriptions.cancel(subscriptionId, true);

  const cancelled = await razorpay.subscriptions.fetch(subscriptionId);
  record.status = cancelled.status;
  record.cancelledAt = new Date();
  await record.save();

  return cancelled;
}

export async function refundPayment(
  userId: string,
  paymentId: string,
  amountPaise?: number
) {
  const payment = await Payment.findOne({ _id: paymentId, userId });
  if (!payment || !payment.razorpayPaymentId || payment.status !== "paid") {
    throw new ApiError(400, "Payment not eligible for refund");
  }

  const refund = await razorpay.payments.refund(payment.razorpayPaymentId, {
    amount: amountPaise ?? payment.amountPaise,
  });

  payment.status = "refunded";
  await payment.save();

  await Transaction.create({
    userId: payment.userId,
    paymentId: payment._id,
    type: "refund",
    amountPaise: refund.amount ?? payment.amountPaise,
    description: "Payment refund",
    razorpayPaymentId: payment.razorpayPaymentId,
    razorpayRefundId: refund.id,
    status: "completed",
  });

  return refund;
}

export async function handleWebhookEvent(event: string, payload: Record<string, unknown>) {
  const pl = payload as {
    payment?: { entity?: { id: string; order_id: string; amount: number } };
    subscription?: {
      entity?: {
        id: string;
        plan_id: string;
        status: string;
        current_start?: number;
        current_end?: number;
        notes?: Record<string, string>;
      };
    };
  };

  if (event === "payment.captured") {
    const paymentEntity = pl.payment?.entity as {
      id: string;
      order_id: string;
      amount: number;
    } | undefined;
    if (paymentEntity?.order_id) {
      const payment = await Payment.findOne({ razorpayOrderId: paymentEntity.order_id });
      if (payment && payment.status !== "paid") {
        payment.razorpayPaymentId = paymentEntity.id;
        payment.status = "paid";
        await payment.save();
        if (payment.purpose === "contact_unlock") {
          await completeUnlockAfterPayment(payment._id.toString());
        }
      }
    }
  }

  if (event === "subscription.activated" || event === "subscription.charged") {
    const subEntity = pl.subscription?.entity;

    if (!subEntity) return;

    const record = await Subscription.findOne({
      razorpaySubscriptionId: subEntity.id,
    });
    if (!record) return;

    record.status = subEntity.status;
    if (subEntity.current_start) {
      record.currentStart = new Date(subEntity.current_start * 1000);
    }
    if (subEntity.current_end) {
      record.currentEnd = new Date(subEntity.current_end * 1000);
    }
    await record.save();

    const user = await User.findById(record.userId);
    if (!user) return;

    if (record.type === "seeker") {
      user.seekerSubscription = {
        planId: record.planId,
        razorpaySubscriptionId: subEntity.id,
        status: "active",
        currentPeriodStart: record.currentStart,
        currentPeriodEnd: record.currentEnd,
        unlocksUsedThisPeriod: 0,
      };
      applySeekerPlanFeatures(user, record.planId as SeekerPlanId);
      await user.save();
      await createNotification(
        user._id,
        "Subscription active",
        `Your ${record.planId} plan is now active.`,
        "subscription"
      );
    } else {
      user.ownerSubscription = {
        planId: record.planId,
        razorpaySubscriptionId: subEntity.id,
        status: "active",
        currentPeriodStart: record.currentStart,
        currentPeriodEnd: record.currentEnd,
      };
      applyOwnerPlanFeatures(user, record.planId as OwnerPlanId);
      await user.save();
    }
  }

  if (event === "subscription.cancelled") {
    const subEntity = pl.subscription?.entity;
    if (!subEntity) return;
    const record = await Subscription.findOne({
      razorpaySubscriptionId: subEntity.id,
    });
    if (!record) return;
    record.status = "cancelled";
    await record.save();

    const user = await User.findById(record.userId);
    if (!user) return;

    if (record.type === "seeker") {
      user.seekerSubscription.status = "cancelled";
      user.featuredBadge = false;
    } else {
      user.ownerSubscription.status = "cancelled";
      user.ownerSubscription.planId = "free";
    }
    await user.save();
  }
}

import { Response, NextFunction, Request } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth.js";
import { Payment } from "../models/Payment.js";
import { Transaction } from "../models/Transaction.js";
import { Subscription } from "../models/Subscription.js";
import { env } from "../config/env.js";
import * as paymentService from "../services/paymentService.js";
import { SEEKER_PLANS, OWNER_PLANS } from "../constants/plans.js";
import type { SeekerPlanId, OwnerPlanId } from "../constants/plans.js";

export function getPlans(_req: Request, res: Response) {
  res.json({
    success: true,
    seekerPlans: Object.values(SEEKER_PLANS),
    ownerPlans: Object.values(OWNER_PLANS).filter((p) => p.id !== "free"),
    razorpayKeyId: env.RAZORPAY_KEY_ID,
    contactUnlockFeePaise: env.CONTACT_UNLOCK_FEE_PAISE,
  });
}

export async function verifyPayment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = z
      .object({
        razorpay_order_id: z.string(),
        razorpay_payment_id: z.string(),
        razorpay_signature: z.string(),
      })
      .parse(req.body);

    const result = await paymentService.verifyAndCapturePayment(
      body.razorpay_order_id,
      body.razorpay_payment_id,
      body.razorpay_signature
    );

    res.json({ success: true, payment: result.payment, alreadyProcessed: result.alreadyProcessed });
  } catch (e) {
    next(e);
  }
}

export async function webhook(req: Request, res: Response) {
  const signature = req.headers["x-razorpay-signature"] as string;
  const rawBody =
    (req as Request & { rawBody?: string }).rawBody ?? JSON.stringify(req.body);

  if (!signature || !paymentService.verifyWebhookSignature(rawBody, signature)) {
    res.status(400).json({ success: false, message: "Invalid webhook signature" });
    return;
  }

  const parsed = rawBody === JSON.stringify(req.body)
    ? req.body
    : (JSON.parse(rawBody) as { event: string; payload: Record<string, unknown> });
  const { event, payload } = parsed;
  await paymentService.handleWebhookEvent(event, payload);
  res.json({ success: true });
}

export async function paymentHistory(req: AuthRequest, res: Response) {
  const payments = await Payment.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, payments });
}

export async function transactions(req: AuthRequest, res: Response) {
  const rows = await Transaction.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, transactions: rows });
}

export async function createSeekerSub(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { planId } = z.object({ planId: z.enum(["starter", "pro", "premium_plus"]) }).parse(req.body);
    const sub = await paymentService.createSeekerSubscription(req.userId!, planId as SeekerPlanId);
    res.json({ success: true, subscription: sub });
  } catch (e) {
    next(e);
  }
}

export async function createOwnerSub(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { planId } = z.object({ planId: z.enum(["silver", "gold", "platinum"]) }).parse(req.body);
    const sub = await paymentService.createOwnerSubscription(req.userId!, planId as OwnerPlanId);
    res.json({ success: true, subscription: sub });
  } catch (e) {
    next(e);
  }
}

export async function cancelSub(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { subscriptionId } = z.object({ subscriptionId: z.string() }).parse(req.body);
    const result = await paymentService.cancelSubscription(req.userId!, subscriptionId);
    res.json({ success: true, subscription: result });
  } catch (e) {
    next(e);
  }
}

export async function refund(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = z
      .object({
        paymentId: z.string(),
        amountPaise: z.number().optional(),
      })
      .parse(req.body);
    const result = await paymentService.refundPayment(
      req.userId!,
      body.paymentId,
      body.amountPaise
    );
    res.json({ success: true, refund: result });
  } catch (e) {
    next(e);
  }
}

export async function mySubscriptions(req: AuthRequest, res: Response) {
  const subs = await Subscription.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json({ success: true, subscriptions: subs });
}

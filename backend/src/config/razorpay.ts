import Razorpay from "razorpay";
import { env } from "./env.js";

export const razorpay = new Razorpay({
  key_id: env.RAZORPAY_KEY_ID,
  key_secret: env.RAZORPAY_KEY_SECRET,
});

export function getRazorpayPlanId(
  type: "seeker" | "owner",
  planId: string
): string | undefined {
  const map: Record<string, string | undefined> = {
    starter: env.RAZORPAY_PLAN_SEEKER_STARTER,
    pro: env.RAZORPAY_PLAN_SEEKER_PRO,
    premium_plus: env.RAZORPAY_PLAN_SEEKER_PREMIUM_PLUS,
    silver: env.RAZORPAY_PLAN_OWNER_SILVER,
    gold: env.RAZORPAY_PLAN_OWNER_GOLD,
    platinum: env.RAZORPAY_PLAN_OWNER_PLATINUM,
  };
  if (type === "seeker" || type === "owner") {
    return map[planId];
  }
  return undefined;
}

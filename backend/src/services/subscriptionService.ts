import { IUser } from "../models/User.js";
import { SEEKER_PLANS, OWNER_PLANS, SeekerPlanId, OwnerPlanId } from "../constants/plans.js";

export function getActiveSeekerPlan(user: IUser): SeekerPlanId | null {
  const sub = user.seekerSubscription;
  if (sub.status !== "active" || !sub.planId) return null;
  if (sub.currentPeriodEnd && sub.currentPeriodEnd < new Date()) return null;
  return sub.planId as SeekerPlanId;
}

export function getOwnerPlan(user: IUser): OwnerPlanId {
  const sub = user.ownerSubscription;
  if (sub.status === "active" && sub.planId && sub.planId !== "free") {
    if (!sub.currentPeriodEnd || sub.currentPeriodEnd >= new Date()) {
      return sub.planId as OwnerPlanId;
    }
  }
  return "free";
}

export function canUseSubscriptionUnlock(user: IUser): boolean {
  const planId = getActiveSeekerPlan(user);
  if (!planId) return false;
  const plan = SEEKER_PLANS[planId];
  if (plan.unlimitedUnlocks) return true;
  if (plan.contactUnlocksPerMonth != null) {
    return user.seekerSubscription.unlocksUsedThisPeriod < plan.contactUnlocksPerMonth;
  }
  return false;
}

export function getOwnerListingLimit(user: IUser): number | null {
  const planId = getOwnerPlan(user);
  return OWNER_PLANS[planId].maxListings;
}

export function applySeekerPlanFeatures(user: IUser, planId: SeekerPlanId): void {
  const plan = SEEKER_PLANS[planId];
  user.featuredBadge = plan.featuredBadge;
  user.seekerSubscription.planId = planId;
}

export function applyOwnerPlanFeatures(user: IUser, planId: OwnerPlanId): void {
  user.ownerSubscription.planId = planId;
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { loadRazorpayScript } from "@/lib/razorpay";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

interface Plan {
  id: string;
  name: string;
  priceInr: number;
  contactUnlocksPerMonth?: number | null;
  unlimitedUnlocks?: boolean;
  maxListings?: number | null;
  featuredListings?: boolean;
  analyticsDashboard?: boolean;
}

export default function SubscriptionsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [seekerPlans, setSeekerPlans] = useState<Plan[]>([]);
  const [ownerPlans, setOwnerPlans] = useState<Plan[]>([]);
  const [tab, setTab] = useState<"seeker" | "owner">("seeker");

  useEffect(() => {
    if (!loading && !user) router.push("/login");
    api<{ seekerPlans: Plan[]; ownerPlans: Plan[] }>("/payments/plans").then((r) => {
      setSeekerPlans(r.seekerPlans);
      setOwnerPlans(r.ownerPlans);
    });
  }, [user, loading, router]);

  const subscribe = async (planId: string, type: "seeker" | "owner") => {
    const path =
      type === "seeker"
        ? "/payments/subscriptions/seeker"
        : "/payments/subscriptions/owner";
    const res = await api<{ subscription: { id: string } }>(path, {
      method: "POST",
      body: JSON.stringify({ planId }),
    });

    await loadRazorpayScript();
    const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!;
    const rzp = new window.Razorpay({
      key,
      subscription_id: res.subscription.id,
      name: "Roomzy",
      description: `${planId} membership`,
      handler: () => router.push("/payments/success?type=subscription"),
    });
    rzp.open();
  };

  const plans = tab === "seeker" ? seekerPlans : ownerPlans;

  return (
    <div className="bg-ink min-h-screen">
      <div className="editorial-container py-16 md:py-24">
        <SectionLabel>Membership</SectionLabel>
        <motion.h1
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="font-display text-display-md text-snow mb-10"
        >
          Choose your plan
        </motion.h1>

        <div className="flex gap-2 mb-12">
          <button
            onClick={() => setTab("seeker")}
            className={`px-5 py-2.5 rounded-full text-sm min-h-[44px] ${
              tab === "seeker" ? "bg-gold text-ink" : "border border-white/10 text-mist"
            }`}
          >
            Seeker
          </button>
          {user?.role === "owner" && (
            <button
              onClick={() => setTab("owner")}
              className={`px-5 py-2.5 rounded-full text-sm min-h-[44px] ${
                tab === "owner" ? "bg-gold text-ink" : "border border-white/10 text-mist"
              }`}
            >
              Owner
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((p, i) => (
            <motion.div
              key={p.id}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="glass-panel rounded-2xl p-8 flex flex-col"
            >
              <p className="text-xs uppercase tracking-widest text-gold">{p.name}</p>
              <p className="font-display text-4xl text-snow mt-4">
                {p.priceInr === 0 ? "Free" : `₹${p.priceInr}`}
              </p>
              {p.priceInr > 0 && <p className="text-mist text-sm">/ month</p>}
              <ul className="text-mist text-sm mt-6 flex-1 space-y-2">
                {p.contactUnlocksPerMonth != null && (
                  <li>{p.contactUnlocksPerMonth} unlocks / mo</li>
                )}
                {p.unlimitedUnlocks && <li>Unlimited unlocks</li>}
                {p.maxListings != null && <li>Up to {p.maxListings} listings</li>}
                {p.maxListings === null && p.id !== "free" && <li>Unlimited listings</li>}
                {p.featuredListings && <li>Featured placement</li>}
                {p.analyticsDashboard && <li>Analytics dashboard</li>}
              </ul>
              {p.priceInr > 0 && (
                <button
                  onClick={() => subscribe(p.id, tab)}
                  className="mt-8 w-full bg-gold text-ink py-3 rounded-full font-medium min-h-[48px]"
                >
                  Subscribe
                </button>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

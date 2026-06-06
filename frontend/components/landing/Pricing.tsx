"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

const plans = [
  {
    name: "Starter",
    price: "₹99",
    desc: "15 contact unlocks / month",
    featured: false,
  },
  {
    name: "Pro",
    price: "₹299",
    desc: "Unlimited unlocks + priority",
    featured: true,
  },
  {
    name: "Premium Plus",
    price: "₹499",
    desc: "AI match + featured badge",
    featured: false,
  },
];

export function Pricing() {
  return (
    <section className="py-section-sm md:py-section bg-gradient-to-b from-[#FFFFFF] to-[#F8FAFC]" id="pricing">
      <div className="editorial-container">
        <SectionLabel>Subscription Plans</SectionLabel>
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="font-display text-display-md sm:text-display-lg text-[#000000] font-semibold tracking-tight leading-[1.05] mb-4"
        >
          Simple, transparent pricing
        </motion.h2>
        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={1}
          className="text-mist mb-14 max-w-lg font-light text-base"
        >
          Begin searching immediately with 3 free contact unlocks. Upgrade when you need more power.
        </motion.p>

        <div className="grid md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className={`rounded-[2.25rem] p-8 sm:p-10 flex flex-col transition-all duration-500 scale-100 hover:scale-[1.02] ${
                plan.featured
                  ? "bg-white border-2 border-gold shadow-glow relative"
                  : "bg-white/70 border border-white/95 shadow-card"
              }`}
            >
              {plan.featured && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gold text-[#000000] text-[9px] font-bold tracking-widest uppercase px-4 py-1 rounded-full shadow-sm">
                  Recommended Plan
                </span>
              )}

              <p className="text-xs font-bold uppercase tracking-widest text-[#000000]">{plan.name}</p>
              
              <div className="flex items-baseline gap-2.5 mt-6">
                <span className="font-display text-4xl sm:text-5xl font-bold text-[#000000]">{plan.price}</span>
                <span className="text-xs text-[#000000] font-semibold">/ month</span>
              </div>
              
              <p className="text-sm mt-6 text-[#000000] font-light leading-relaxed flex-1 border-t border-black/[0.05] pt-6">
                {plan.desc}
              </p>
              
              <Link
                href="/subscriptions"
                className="mt-10 text-center py-4 rounded-[9999px] font-bold transition-all duration-300 ease-out min-h-[50px] flex items-center justify-center text-sm shadow-sm bg-[#0056D6] hover:bg-[#0047B3] text-[#FFFFFF]"
              >
                Choose {plan.name}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

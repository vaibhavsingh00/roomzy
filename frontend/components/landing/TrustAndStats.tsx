"use client";

import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

const stats = [
  { value: "12,400+", label: "Active listings" },
  { value: "98%", label: "Verified owners" },
  { value: "< 2s", label: "Avg. load time" },
  { value: "4.9★", label: "Trust rating" },
];

const trust = [
  "Razorpay-secured payments",
  "Masked contacts until unlock",
  "Post-stay reviews",
  "24/7 dispute support",
];

export function TrustAndStats() {
  return (
    <section className="py-section-sm md:py-section bg-gradient-to-b from-[#F8FAFC] to-[#FFFFFF] border-y border-black/[0.04]" id="about">
      <div className="editorial-container">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="text-left">
            <SectionLabel>Platform Standards</SectionLabel>
            <motion.h2
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="font-display text-display-md sm:text-display-lg text-[#000000] font-semibold tracking-tight leading-[1.05] mb-8"
            >
              Built for trust <br />
              at scale
            </motion.h2>
            <ul className="space-y-5">
              {trust.map((item, i) => (
                <motion.li
                  key={item}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  custom={i}
                  className="flex items-center gap-4 text-[#000000] font-medium"
                >
                  <span className="w-5 h-5 rounded-full bg-gold/15 border border-gold/30 flex items-center justify-center shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                  </span>
                  {item}
                </motion.li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-6">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                className="text-center p-8 rounded-[2rem] bg-white/70 border border-white/95 shadow-card hover:shadow-luxe hover:scale-105 transition-all duration-300"
              >
                <p className="font-display text-4xl sm:text-5xl font-bold text-gold tracking-tight">{s.value}</p>
                <p className="text-xs text-mist font-semibold uppercase tracking-wider mt-3">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

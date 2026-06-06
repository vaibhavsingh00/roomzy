"use client";

import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { fadeUp } from "@/lib/motion";

export function AIMatch() {
  return (
    <section className="py-section-sm md:py-section bg-gradient-to-b from-[#F8FAFC] to-[#FFFFFF] relative overflow-hidden">
      {/* Background ambient gold aura */}
      <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-[#0056D6]/5 rounded-full blur-[130px] pointer-events-none" />

      <div className="editorial-container relative">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column - Editorial copy */}
          <div className="lg:col-span-6 text-left">
            <SectionLabel>AI Matchmaker</SectionLabel>
            <motion.h2
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="font-display text-display-md sm:text-display-lg text-[#000000] font-semibold tracking-tight leading-[1.05] mb-6"
            >
              Your lifestyle. <br />
              Matched by <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0056D6] to-[#003A8C] italic">Intelligence</span>
            </motion.h2>
            <motion.p
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={1}
              className="text-mist text-base sm:text-lg mb-10 leading-relaxed font-light max-w-lg"
            >
              Premium members get hyper-personalized matching across commute times, dietary preferences, flatmate vibes, and exact budgets — far beyond simple postal codes.
            </motion.p>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={2}
            >
              <MagneticButton href="/subscriptions" variant="primary" className="!bg-[#0056D6] !text-white hover:bg-[#1D4ED8] font-medium px-8 shadow-md">
                Try AI Match
              </MagneticButton>
            </motion.div>
          </div>

          {/* Right Column - Premium Mock Card */}
          <div className="lg:col-span-6 flex justify-center items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[420px] bg-white/70 border border-white/80 rounded-[2.25rem] shadow-luxe p-6 sm:p-8 relative overflow-hidden"
            >
              {/* Card top branding decor */}
              <div className="flex justify-between items-center mb-8 border-b border-black/[0.05] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#003A8C] to-[#0B4ABF] flex items-center justify-center text-white text-xs font-bold font-display shadow-sm">
                    R
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-ink">Roomzy AI Recommendation</p>
                    <p className="text-[10px] text-mist">Analyzing co-living spaces...</p>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-600 font-semibold px-2 py-0.5 rounded-full border border-emerald-500/15">
                  Live
                </span>
              </div>

              {/* Large Score Indicator */}
              <div className="flex items-center gap-6 mb-8 bg-[#003A8C]/5 border border-[#003A8C]/10 rounded-2xl p-4.5">
                <div className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-[#003A8C] to-[#0B4ABF] flex items-center justify-center shadow-md">
                  <div className="absolute inset-1 rounded-full bg-white flex flex-col items-center justify-center">
                    <span className="font-display font-bold text-2xl text-ink leading-none">95%</span>
                    <span className="text-[8px] font-semibold text-[#0056D6] tracking-widest uppercase">Match</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink leading-tight">Ideal Match Found</p>
                  <p className="text-xs text-mist mt-1 leading-normal">This property aligns perfectly with your co-living constraints.</p>
                </div>
              </div>

              {/* Verified Checklist Items */}
              <div className="space-y-4">
                <p className="text-[10px] uppercase font-bold tracking-widest text-mist mb-2">Match Reason Breakdown</p>
                
                {[
                  { text: "Within Budget Limit", sub: "Saved ₹1,500/mo on targeted caps" },
                  { text: "Premium Food Included", sub: "3 home-style meals covered daily" },
                  { text: "Metro Station Nearby", sub: "Green Line is exactly a 5-min walk" },
                  { text: "Student & Professional Friendly", sub: "Quiet study zones, high-speed Wi-Fi" },
                ].map((item, i) => (
                  <motion.div
                    key={item.text}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 + i * 0.1, duration: 0.5 }}
                    className="flex items-start gap-3"
                  >
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-xs shrink-0 mt-0.5 border border-emerald-200">
                      ✓
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-ink">{item.text}</p>
                      <p className="text-[10px] text-mist mt-0.5 font-light">{item.sub}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Minimal floating elements for design polish */}
              <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-[#D6B16D]/8 rounded-full blur-[20px]" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

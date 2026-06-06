"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { fadeUp } from "@/lib/motion";

export function ReelsPreview() {
  return (
    <section className="py-section-sm md:py-section bg-gradient-to-b from-[#FFFFFF] to-[#F8FAFC] overflow-hidden">
      <div className="editorial-container grid lg:grid-cols-2 gap-16 items-center">
        {/* Left column info copy */}
        <div className="text-left">
          <SectionLabel>Immersive Discovery</SectionLabel>
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="font-display text-display-md sm:text-display-lg text-[#000000] font-semibold tracking-tight leading-[1.05] mb-6"
          >
            Scroll rooms <br />
            like <span className="text-[#000000] italic">Stories</span>
          </motion.h2>
          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={1}
            className="text-mist text-base sm:text-lg leading-relaxed mb-8 max-w-md font-light"
          >
            Full-screen premium walkthroughs. Click to save, share, chat directly, and lock custom rents — an interactive app-like co-living discovery that leaves flat lists in the past.
          </motion.p>
          <MagneticButton href="/reels" variant="primary" className="!bg-[#0056D6] !text-white hover:bg-[#1D4ED8] font-medium shadow-md">
            Launch Room Reels
          </MagneticButton>
        </div>

        {/* Right column luxury phone container */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-[290px] sm:w-[330px]"
        >
          {/* Custom phone shell frame */}
          <div className="aspect-[9/16.5] rounded-[2.5rem] border-4 border-slate-900 overflow-hidden shadow-luxe bg-slate-950 p-1.5 relative group cursor-pointer">
            {/* Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-slate-900 rounded-b-2xl z-30 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-slate-800" />
            </div>

            <div className="relative w-full h-full rounded-[2.2rem] overflow-hidden bg-slate-900">
              {/* Serving our luxury room reels visual render */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
                style={{
                  backgroundImage: `url('/reels-3d.png')`,
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/20" />
              
              {/* Reels visual labels */}
              <div className="absolute bottom-6 left-5 right-5 text-white text-left z-20">
                <div className="flex items-center gap-2 mb-2 bg-[#0056D6] px-3 py-1 rounded-full w-max text-[9px] font-bold uppercase tracking-wider text-white">
                  ⚡ AI Match: 95%
                </div>
                <p className="font-display text-xl font-semibold tracking-wide text-white">Indiranagar Luxury Suite</p>
                <p className="text-[#3B82F6] text-xs font-semibold mt-1">₹14,500 / mo</p>
              </div>

              {/* Side Floating Instagram style buttons */}
              <div className="absolute right-4 bottom-20 flex flex-col gap-4.5 z-20">
                {[
                  { label: "♥", text: "1.2k" },
                  { label: "💬", text: "88" },
                  { label: "↗", text: "Share" },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col items-center gap-1">
                    <span className="w-11 h-11 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white text-sm hover:bg-[#0056D6] hover:border-[#0056D6] hover:text-white shadow-md transition-all active:scale-90">
                      {item.label}
                    </span>
                    <span className="text-[9px] text-white/80 font-medium tracking-wide">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Dynamic background glow */}
          <div className="absolute -z-10 -inset-8 bg-[#D6B16D]/8 blur-[50px] rounded-full" />
        </motion.div>
      </div>
    </section>
  );
}

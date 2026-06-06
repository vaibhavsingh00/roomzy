"use client";

import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

const quotes = [
  {
    text: "Finally a PG platform that doesn't feel like a spreadsheet. The reels sold me on the room before I even visited.",
    name: "Ananya R.",
    role: "Product Designer, Bangalore",
  },
  {
    text: "Unlocked three contacts on trial, subscribed to Pro — worth every rupee. Owners actually respond here.",
    name: "Rohan K.",
    role: "Software Engineer, Pune",
  },
  {
    text: "As an owner, Platinum analytics showed me exactly when students peak-search. My occupancy jumped 40%.",
    name: "Priya M.",
    role: "PG Owner, Hyderabad",
  },
];

export function Testimonials() {
  return (
    <section className="py-section-sm md:py-section bg-[#FFFFFF]" aria-label="Testimonials">
      <div className="editorial-container">
        <SectionLabel>Client Stories</SectionLabel>
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="font-display text-display-md sm:text-display-lg text-[#000000] font-semibold tracking-tight leading-[1.05] mb-16"
        >
          Trusted by <br />
          thousands
        </motion.h2>

        <div className="grid md:grid-cols-3 gap-8">
          {quotes.map((q, i) => (
            <motion.blockquote
              key={q.name}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="bg-white/70 border border-white/95 rounded-[2.25rem] p-8 sm:p-10 flex flex-col shadow-card hover:shadow-luxe hover:scale-[1.02] transition-all duration-500 relative"
            >
              {/* Luxury Quote Mark decoration */}
              <div className="absolute top-6 right-8 text-6xl text-gold/20 font-serif pointer-events-none select-none">“</div>
              
              <p className="text-[#000000] text-base sm:text-lg leading-relaxed flex-1 font-light italic relative z-10">
                &ldquo;{q.text}&rdquo;
              </p>
              <footer className="mt-8 pt-6 border-t border-black/[0.05]">
                <cite className="not-italic font-display font-semibold text-lg text-ink block">{q.name}</cite>
                <p className="text-xs text-mist font-semibold mt-1 uppercase tracking-wider">{q.role}</p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

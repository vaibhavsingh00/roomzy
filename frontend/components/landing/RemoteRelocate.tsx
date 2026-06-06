"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

export function RemoteRelocate() {
  // Interactive state for the mockup card buttons
  const [requestSent, setRequestSent] = useState(false);
  const [chatOpened, setChatOpened] = useState(false);
  const [connected, setConnected] = useState(false);

  return (
    <section className="py-section-sm md:py-section bg-gradient-to-b from-[#F8FAFC] to-[#FFFFFF] relative overflow-hidden">
      {/* Ambient background accent */}
      <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-[#0056D6]/5 to-transparent pointer-events-none" />
      <div className="absolute left-10 bottom-0 w-72 h-72 bg-[#0056D6]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="editorial-container relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Column: Branding, Value proposition & Details */}
          <div className="text-left">
            <SectionLabel>AI Matchmaker</SectionLabel>
            <motion.h2
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="font-display text-display-md sm:text-display-lg text-slate-900 font-semibold tracking-tight leading-[1.05]"
            >
              Find Your Perfect <br />
              Roommate
            </motion.h2>
            
            <motion.p
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={1}
              className="text-slate-500 text-base sm:text-lg mt-6 leading-relaxed font-light"
            >
              India&apos;s smartest platform matches you with like-minded flatmates. Compare compatibility scores based on lifestyle, diet, hobbies, and working hours before you connect.
            </motion.p>

            {/* Smart bullet point badges */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={2}
              className="mt-8 space-y-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-xs shrink-0">✓</div>
                <span className="text-sm font-bold text-slate-700">90%+ lifestyle alignment indexing</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-xs shrink-0">✓</div>
                <span className="text-sm font-bold text-slate-700">Verified student & corporate profiles</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-xs shrink-0">✓</div>
                <span className="text-sm font-bold text-slate-700">Direct secure in-app messaging</span>
              </div>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={3}
              className="flex flex-wrap gap-6 mt-10"
            >
              <Link href="/roommate" className="inline-flex items-center justify-center bg-[#0056D6] hover:bg-[#1D4ED8] text-white font-bold px-6 py-3 rounded-full hover:scale-105 transition-all text-xs tracking-wider uppercase min-h-[44px]">
                Browse Roommates Hub <span className="ml-1 text-xs">→</span>
              </Link>
              <Link href="/ai-match" className="inline-flex items-center justify-center bg-white border border-slate-200 text-slate-700 hover:text-[#0056D6] hover:border-[#0056D6] font-bold px-6 py-3 rounded-full transition-colors text-xs tracking-wider uppercase min-h-[44px]">
                Take AI Quiz
              </Link>
            </motion.div>
          </div>
          
          {/* Right Column: Premium Rahul Profile Matching Showcase */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={2}
            className="w-full flex justify-center"
          >
            <div className="w-full max-w-[460px] bg-white border border-slate-200/80 rounded-[2.5rem] shadow-luxe p-6 sm:p-8 relative transition-all duration-300 hover:shadow-blueLuxe">
              
              {/* Header inside Card */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-tr from-[#0056D6] to-[#60A5FA] rounded-2xl flex items-center justify-center text-white font-display font-bold text-lg shadow-sm">
                    R
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-slate-900 text-base leading-tight">Rahul</h3>
                    <div className="flex items-center gap-1 mt-0.5 text-xs text-slate-400">
                      <svg className="w-3.5 h-3.5 text-slate-300" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      <span>Noida, Uttar Pradesh</span>
                    </div>
                  </div>
                </div>

                {/* glowing compatibility score indicator */}
                <div className="bg-emerald-50 border border-emerald-100 px-3.5 py-1.5 rounded-full text-center shadow-sm relative group">
                  <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                  <span className="text-[10px] sm:text-xs font-bold text-emerald-600 block tracking-wide">
                    91% AI Match
                  </span>
                </div>
              </div>

              {/* Budget Badge banner */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-6 flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Target Budget</span>
                <span className="text-base font-display font-bold text-[#0056D6]">₹7,000 <span className="text-xs text-slate-400 font-normal">/ month</span></span>
              </div>

              {/* Compatibility Tags Grid */}
              <div className="space-y-4 mb-8">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Lifestyle Compatibility Details</span>
                
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-slate-50/80 border border-slate-100/80 rounded-xl px-3 py-2 flex items-center gap-2">
                    <span className="text-sm">🎓</span>
                    <div className="text-left">
                      <span className="block text-[9px] text-slate-400 font-medium leading-none uppercase">Occupation</span>
                      <span className="text-[11px] font-bold text-slate-800">Student</span>
                    </div>
                  </div>

                  <div className="bg-slate-50/80 border border-slate-100/80 rounded-xl px-3 py-2 flex items-center gap-2">
                    <span className="text-sm">🥕</span>
                    <div className="text-left">
                      <span className="block text-[9px] text-slate-400 font-medium leading-none uppercase">Food Preference</span>
                      <span className="text-[11px] font-bold text-slate-800">Vegetarian</span>
                    </div>
                  </div>

                  <div className="bg-slate-50/80 border border-slate-100/80 rounded-xl px-3 py-2 flex items-center gap-2">
                    <span className="text-sm">🚭</span>
                    <div className="text-left">
                      <span className="block text-[9px] text-slate-400 font-medium leading-none uppercase">Lifestyle Habit</span>
                      <span className="text-[11px] font-bold text-slate-800">Non-Smoker</span>
                    </div>
                  </div>

                  <div className="bg-slate-50/80 border border-slate-100/80 rounded-xl px-3 py-2 flex items-center gap-2">
                    <span className="text-sm">📅</span>
                    <div className="text-left">
                      <span className="block text-[9px] text-slate-400 font-medium leading-none uppercase">Timeline</span>
                      <span className="text-[11px] font-bold text-slate-800">July 2026</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive buttons bar with clean toast status notifications */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setRequestSent(!requestSent)}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all min-h-[42px] ${
                      requestSent
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-[#0056D6] hover:bg-[#1D4ED8] text-white shadow-sm hover:scale-[1.02] active:scale-[0.98]"
                    }`}
                  >
                    {requestSent ? "✓ Request Sent" : "Send Request"}
                  </button>

                  <button
                    onClick={() => setChatOpened(!chatOpened)}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all min-h-[42px] ${
                      chatOpened
                        ? "bg-[#0056D6] text-white"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200"
                    }`}
                  >
                    {chatOpened ? "💬 Opening Chat..." : "Chat Direct"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl px-4 py-2 flex items-center justify-center gap-2">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">Live Match Ready</span>
                  </div>

                  <button
                    onClick={() => setConnected(!connected)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all min-h-[38px] ${
                      connected
                        ? "border-emerald-500 text-emerald-600 bg-emerald-50"
                        : "border border-slate-200 hover:border-[#0056D6] hover:text-[#0056D6] text-slate-500"
                    }`}
                  >
                    {connected ? "✓ Connected" : "Connect"}
                  </button>
                </div>
              </div>

              {/* Status Message */}
              <AnimatePresence>
                {(requestSent || chatOpened || connected) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute -bottom-14 inset-x-0 mx-auto w-max max-w-[90%] bg-slate-900 text-white text-[11px] font-semibold px-4.5 py-2 rounded-full shadow-lg text-center"
                  >
                    {requestSent && "Request sent successfully to Rahul!"}
                    {!requestSent && chatOpened && "Initializing secure chat channel..."}
                    {!requestSent && !chatOpened && connected && "Connected with Rahul. Add to match feed!"}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}


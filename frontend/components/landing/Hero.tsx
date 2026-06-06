"use client";

import { motion } from "framer-motion";
import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { fadeUp } from "@/lib/motion";

type TabId = "pg" | "room" | "flat" | "roommate";

export function Hero() {
  const router = useRouter();
  const ref = useRef<HTMLElement>(null);
  
  // Tab states for search drawer
  const [activeTab, setActiveTab] = useState<TabId>("pg");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [moveInDate, setMoveInDate] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (activeTab) params.set("category", activeTab);
    if (location) params.set("city", location);
    if (budget) params.set("maxRent", budget);
    if (moveInDate) params.set("moveInDate", moveInDate);
    router.push(`/listings?${params.toString()}`);
  };

  const highlights = [
    "PG Starting From ₹4000",
    "Verified Owners",
    "No Brokerage",
    "AI Room Match",
    "Find Perfect Roommate",
    "Direct Owner Contact",
  ];

  return (
    <section
      ref={ref}
      className="relative min-h-[105vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#003A8C] via-[#0056D6] to-[#0B4ABF] py-24 lg:py-32"
    >
      {/* Ambient backgrounds */}
      <div className="absolute inset-0 bg-hero-mesh opacity-90 mix-blend-overlay" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#FFFFFF] to-transparent pointer-events-none" />
      <div className="absolute -left-40 top-20 w-96 h-96 bg-[#3B82F6] rounded-full blur-[140px] opacity-40" />

      <div className="relative editorial-container w-full grid lg:grid-cols-12 gap-12 lg:gap-8 items-center z-10 pt-16">
        {/* Left Column */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
          className="lg:col-span-7 text-white text-left flex flex-col justify-center"
        >
          {/* Trust Badge */}
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 px-4.5 py-1.5 rounded-full w-max mb-6 shadow-sm"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-pulse" />
            <span className="text-[10px] tracking-[0.25em] font-semibold text-white/90 uppercase">
              India&apos;s Smartest AI room discovery Platform
            </span>
          </motion.div>

          {/* Option 4 Headline */}
          <motion.h1
            variants={fadeUp}
            className="font-display font-semibold text-[40px] sm:text-[56px] lg:text-[68px] leading-[1.05] tracking-tight text-white max-w-[18ch]"
          >
            Rooms, PGs & Roommates <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#60A5FA] via-[#93C5FD] to-[#3B82F6] italic">— All In One Place</span>
          </motion.h1>

          {/* Subheading blend */}
          <motion.p
            variants={fadeUp}
            className="mt-6 text-base sm:text-lg text-white/80 max-w-xl leading-relaxed font-light"
          >
            Move In Faster. Spend Less. Live Better. India&apos;s smartest platform for 
            affordable rooms, PGs, flats & roommates starting from ₹4,000 with zero brokerage.
          </motion.p>

          {/* Search Bar Drawer */}
          <motion.div
            variants={fadeUp}
            className="mt-8 w-full max-w-xl bg-white rounded-3xl p-5 shadow-blueLuxe text-slate-900 border border-slate-200/60"
          >
            {/* Tabs */}
            <div className="flex border-b border-slate-100 pb-3 mb-4 gap-2">
              {(["pg", "room", "flat", "roommate"] as TabId[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all min-h-[38px] ${
                    activeTab === tab
                      ? "bg-[#0056D6] text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  {tab === "pg" ? "PG" : tab === "room" ? "Room" : tab === "flat" ? "Flat" : "Roommate"}
                </button>
              ))}
            </div>

            {/* Fields Form */}
            <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <label className="block text-left">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Location</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Noida"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2.5 text-xs font-semibold focus:border-[#0056D6] focus:ring-1 focus:ring-[#0056D6] transition-all outline-none min-h-[40px]"
                />
              </label>

              <label className="block text-left">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Max Budget</span>
                <input
                  type="number"
                  placeholder="₹8,000"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2.5 text-xs font-semibold focus:border-[#0056D6] focus:ring-1 focus:ring-[#0056D6] transition-all outline-none min-h-[40px]"
                />
              </label>

              <label className="block text-left">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Move-in Date</span>
                <input
                  type="date"
                  value={moveInDate}
                  onChange={(e) => setMoveInDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2.5 text-xs font-semibold focus:border-[#0056D6] focus:ring-1 focus:ring-[#0056D6] transition-all outline-none min-h-[40px]"
                />
              </label>

              <div className="sm:col-span-3 mt-3">
                <button
                  type="submit"
                  className="w-full bg-[#0056D6] hover:bg-[#1D4ED8] text-white font-bold py-3 rounded-xl transition-all text-xs tracking-wide uppercase min-h-[44px]"
                >
                  Find My Stay
                </button>
              </div>
            </form>
          </motion.div>

          {/* Highlight badges checklists */}
          <motion.div
            variants={fadeUp}
            className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 max-w-xl"
          >
            {highlights.map((h) => (
              <span key={h} className="text-white/90 text-xs font-semibold flex items-center gap-1.5">
                <span className="text-[#3B82F6] font-bold">✓</span> {h}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Right Column */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="lg:col-span-5 flex justify-center items-center relative"
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            className="relative w-full max-w-[440px] aspect-[4/5] rounded-[2.5rem] border border-white/20 overflow-hidden shadow-blueLuxe bg-white/5 backdrop-blur-md p-3 group cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="relative w-full h-full rounded-[2rem] overflow-hidden bg-gradient-to-b from-[#003A8C]/20 to-[#0F172A]/40">
              <Image
                src="/hero-3d.png"
                alt="Luxury Roomzy 3D architectural apartment model"
                fill
                priority
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            
            {/* Absolute badges hidden on mobile viewport to prevent horizontal overflows */}
            <div className="absolute -top-4 -right-4 glass-panel !bg-white/95 !border-none px-4 py-2 rounded-2xl shadow-luxe hidden sm:flex items-center gap-2 transform rotate-3">
              <span className="text-xs font-display font-semibold text-slate-900">Rooms starting from ₹4,000</span>
              <span className="text-xs">💰</span>
            </div>
            <div className="absolute bottom-10 -left-6 glass-panel !bg-white/95 !border-none px-4 py-2.5 rounded-2xl shadow-luxe hidden sm:flex items-center gap-2 transform -rotate-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-semibold text-slate-900 tracking-wide uppercase">AI Match Score: 98%</span>
            </div>
          </motion.div>

          <div className="absolute -z-10 w-[350px] h-[350px] bg-[#0056D6] rounded-full blur-[100px] opacity-15" />
        </motion.div>
      </div>

      {/* Pointer guide */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/50 text-[10px] tracking-widest uppercase pointer-events-none"
        aria-hidden
      >
        <span>Discover More</span>
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
          className="w-px h-8 bg-gradient-to-b from-[#0056D6]/0 via-[#0056D6] to-[#0056D6]/0"
        />
      </motion.div>
    </section>
  );
}

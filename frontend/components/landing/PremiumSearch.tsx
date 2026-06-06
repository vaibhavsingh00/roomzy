"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

const cities = ["Bangalore", "Mumbai", "Delhi", "Hyderabad", "Pune", "Chennai"];

interface CategoryItem {
  label: string;
  queryParam: string;
  queryValue: string;
  icon: React.ReactNode;
  subtitle: string;
}

export function PremiumSearch() {
  const router = useRouter();
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");

  const search = () => {
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (budget) params.set("maxRent", budget);
    router.push(`/listings?${params.toString()}`);
  };

  const handleQuickFilter = (param: string, value: string) => {
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    params.set(param, value);
    router.push(`/listings?${params.toString()}`);
  };

  // Curated Budgets
  const budgetFilters: CategoryItem[] = [
    {
      label: "PG Under ₹4,000",
      queryParam: "maxRent",
      queryValue: "4000",
      subtitle: "Absolute affordability",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: "PG Under ₹6,000",
      queryParam: "maxRent",
      queryValue: "6000",
      subtitle: "Budget-friendly stays",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
    },
    {
      label: "PG Under ₹8,000",
      queryParam: "maxRent",
      queryValue: "8000",
      subtitle: "Comfort and convenience",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
        </svg>
      ),
    },
    {
      label: "PG Under ₹10,000",
      queryParam: "maxRent",
      queryValue: "10000",
      subtitle: "Premium single occupancy",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
    },
  ];

  // Curated Lifestyle
  const lifestyleFilters: CategoryItem[] = [
    {
      label: "Student Rooms",
      queryParam: "lifestyle",
      queryValue: "student",
      subtitle: "Close to campus & libraries",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
    },
    {
      label: "Professional Rooms",
      queryParam: "lifestyle",
      queryValue: "professional",
      subtitle: "High-speed WiFi & desk space",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4.674 8.893A3 3 0 0013.717 11.5c-.754-.047-1.503-.047-2.257 0a3 3 0 00-1.957 2.393M16 11.5v6H8v-6l8 5.5z" />
        </svg>
      ),
    },
    {
      label: "Family Rentals",
      queryParam: "category",
      queryValue: "flat",
      subtitle: "Spacious apartments & flats",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      label: "Girls PG",
      queryParam: "gender",
      queryValue: "female",
      subtitle: "Secure gated female co-living",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4a4 4 0 100 8 4 4 0 000-8zM12 14v7m-3-3h6" />
        </svg>
      ),
    },
    {
      label: "Boys PG",
      queryParam: "gender",
      queryValue: "male",
      subtitle: "Interactive verified male co-living",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h6m0 0v6m0-6L14 10a4 4 0 11-1.414-1.414L19 3z" />
        </svg>
      ),
    },
  ];

  // Curated Proximity
  const proximityFilters: CategoryItem[] = [
    {
      label: "Near Metro Stations",
      queryParam: "proximity",
      queryValue: "metro",
      subtitle: "Under 5 mins walk to transit",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-2m-4-1v8m0 0l3-3m-3 3L9 8" />
        </svg>
      ),
    },
    {
      label: "Near Colleges",
      queryParam: "proximity",
      queryValue: "colleges",
      subtitle: "Campus-proximate locations",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      label: "Near IT Parks",
      queryParam: "proximity",
      queryValue: "it_parks",
      subtitle: "Ideal for tech employees",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      label: "Near Offices",
      queryParam: "proximity",
      queryValue: "offices",
      subtitle: "Walking distance to corporate parks",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2M3 21h4m10 0h4M9 3v18m6-18v18" />
        </svg>
      ),
    },
    {
      label: "Near Universities",
      queryParam: "proximity",
      queryValue: "universities",
      subtitle: "Student community micro-hubs",
      icon: (
        <svg className="w-5 h-5 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path d="M12 14l9-5-9-5-9 5 9 5z" />
          <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0v6.5m7.5-6.5v4m-15-4v4" />
        </svg>
      ),
    },
  ];

  return (
    <section className="py-section-sm md:py-section bg-gradient-to-b from-[#FFFFFF] to-[#F8FAFC] relative">
      <div className="editorial-container">
        {/* Instant Search Bar Header */}
        <div className="mb-16">
          <SectionLabel>Instant Discovery</SectionLabel>
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
            className="font-display text-display-md sm:text-display-lg text-slate-900 font-semibold tracking-tight leading-[1.05] max-w-lg mb-8"
          >
            Where will you <br />
            live next?
          </motion.h2>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={1}
            className="bg-white border border-slate-200/80 rounded-[2.25rem] p-6 md:p-8 shadow-luxe max-w-4xl relative overflow-hidden"
          >
            <div className="grid md:grid-cols-[1.2fr_1fr_auto] gap-6 items-end relative z-10">
              <label className="block">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3 block">
                  Destination City
                </span>
                <div className="relative">
                  <input
                    list="cities"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Type city e.g. Noida"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-[#0056D6] focus:ring-2 focus:ring-[#0056D6]/20 transition-all text-sm font-medium outline-none min-h-[52px]"
                  />
                  <datalist id="cities">
                    {cities.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
              </label>

              <label className="block">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3 block">
                  Maximum Budget Limit
                </span>
                <div className="relative">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-sm text-slate-400 font-semibold">₹</span>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="20,000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-9 pr-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-[#0056D6] focus:ring-2 focus:ring-[#0056D6]/20 transition-all text-sm font-medium outline-none min-h-[52px]"
                  />
                </div>
              </label>

              <button
                onClick={search}
                className="w-full md:w-auto bg-[#0056D6] hover:bg-[#1D4ED8] text-white font-bold px-10 py-4.5 rounded-2xl hover:shadow-blueLuxe hover:scale-[1.02] active:scale-[0.98] transition-all text-sm min-h-[52px]"
              >
                Search Spaces
              </button>
            </div>

            <div className="absolute -top-16 -right-16 w-36 h-36 bg-[#0056D6]/5 rounded-full blur-2xl" />
          </motion.div>

          {/* Quick links tag system */}
          <div className="flex flex-wrap gap-2.5 mt-8 items-center">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Popular Cities:</span>
            {cities.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setCity(c);
                  router.push(`/listings?city=${encodeURIComponent(c)}`);
                }}
                className="text-xs text-slate-700 font-bold bg-white border border-slate-200/80 rounded-full px-5 py-2.5 hover:border-[#0056D6] hover:text-[#0056D6] hover:scale-105 active:scale-95 transition-all min-h-[38px] shadow-sm"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Brand Divider */}
        <div className="w-full h-px bg-slate-100 my-16" />

        {/* Browse Categories Shelf */}
        <div>
          <div className="mb-10 text-center md:text-left">
            <SectionLabel>Curated Shelves</SectionLabel>
            <motion.h3
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="font-display text-2xl md:text-3xl text-slate-900 font-bold tracking-tight mt-2"
            >
              Browse Stays Your Way
            </motion.h3>
            <p className="text-sm text-slate-500 mt-2 max-w-xl font-light">
              Direct connections, zero brokerage charges, and instant AI roommate matchmaking across premium locations.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* COLUMN 1: Curated Budgets */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-slate-100">
                <div className="p-2.5 bg-[#0056D6]/10 rounded-xl">
                  <svg className="w-6 h-6 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-display font-bold text-slate-900 text-base">Curated Budgets</h4>
                  <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Starts at ₹4,000</span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {budgetFilters.map((filter) => (
                  <button
                    key={filter.label}
                    onClick={() => handleQuickFilter(filter.queryParam, filter.queryValue)}
                    className="group flex items-center justify-between text-left p-3.5 bg-slate-50 hover:bg-[#0056D6]/5 border border-transparent hover:border-[#0056D6]/20 rounded-2xl transition-all duration-200"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="p-2 bg-white rounded-lg border border-slate-100 group-hover:scale-110 transition-transform">
                        {filter.icon}
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-slate-800 group-hover:text-[#0056D6] transition-colors">{filter.label}</span>
                        <span className="block text-[10px] text-slate-400 font-medium">{filter.subtitle}</span>
                      </div>
                    </div>
                    <span className="text-slate-300 group-hover:text-[#0056D6] group-hover:translate-x-1 transition-all text-xs font-bold">→</span>
                  </button>
                ))}
              </div>
            </motion.div>

            {/* COLUMN 2: Lifestyle Hubs */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={1}
              className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-slate-100">
                <div className="p-2.5 bg-[#0056D6]/10 rounded-xl">
                  <svg className="w-6 h-6 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-display font-bold text-slate-900 text-base">Lifestyle Hubs</h4>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Demographic Match</span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {lifestyleFilters.map((filter) => (
                  <button
                    key={filter.label}
                    onClick={() => handleQuickFilter(filter.queryParam, filter.queryValue)}
                    className="group flex items-center justify-between text-left p-3.5 bg-slate-50 hover:bg-[#0056D6]/5 border border-transparent hover:border-[#0056D6]/20 rounded-2xl transition-all duration-200"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="p-2 bg-white rounded-lg border border-slate-100 group-hover:scale-110 transition-transform">
                        {filter.icon}
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-slate-800 group-hover:text-[#0056D6] transition-colors">{filter.label}</span>
                        <span className="block text-[10px] text-slate-400 font-medium">{filter.subtitle}</span>
                      </div>
                    </div>
                    <span className="text-slate-300 group-hover:text-[#0056D6] group-hover:translate-x-1 transition-all text-xs font-bold">→</span>
                  </button>
                ))}
              </div>
            </motion.div>

            {/* COLUMN 3: Proximities */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={2}
              className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-slate-100">
                <div className="p-2.5 bg-[#0056D6]/10 rounded-xl">
                  <svg className="w-6 h-6 text-[#0056D6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-display font-bold text-slate-900 text-base">Transit & Proximity</h4>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Under 1km Commutes</span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {proximityFilters.map((filter) => (
                  <button
                    key={filter.label}
                    onClick={() => handleQuickFilter(filter.queryParam, filter.queryValue)}
                    className="group flex items-center justify-between text-left p-3.5 bg-slate-50 hover:bg-[#0056D6]/5 border border-transparent hover:border-[#0056D6]/20 rounded-2xl transition-all duration-200"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="p-2 bg-white rounded-lg border border-slate-100 group-hover:scale-110 transition-transform">
                        {filter.icon}
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-slate-800 group-hover:text-[#0056D6] transition-colors">{filter.label}</span>
                        <span className="block text-[10px] text-slate-400 font-medium">{filter.subtitle}</span>
                      </div>
                    </div>
                    <span className="text-slate-300 group-hover:text-[#0056D6] group-hover:translate-x-1 transition-all text-xs font-bold">→</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}


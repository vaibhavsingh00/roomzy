"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import {
  ListingCardPremium,
  ListingSummary,
} from "@/components/listings/ListingCardPremium";
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

function ListingsContent() {
  const searchParams = useSearchParams();
  const [listings, setListings] = useState<ListingSummary[]>([]);
  const [city, setCity] = useState(searchParams.get("city") ?? "");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (city) params.set("city", city);
      
      const maxRent = searchParams.get("maxRent");
      if (maxRent) params.set("maxRent", maxRent);
      
      const category = searchParams.get("category");
      if (category) params.set("category", category);
      
      const gender = searchParams.get("gender");
      if (gender) params.set("gender", gender);
      
      const proximity = searchParams.get("proximity");
      if (proximity) params.set("proximity", proximity);
      
      const lifestyle = searchParams.get("lifestyle");
      if (lifestyle) params.set("lifestyle", lifestyle);

      const res = await api<{ listings: ListingSummary[] }>(`/listings?${params}`);
      setListings(
        res.listings.map((l) => {
          const raw = l as ListingSummary & { _id?: string; id?: string };
          return { ...l, id: String(raw.id ?? raw._id ?? "") };
        })
      );
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [city, searchParams]);

  useEffect(() => {
    setCity(searchParams.get("city") ?? "");
  }, [searchParams]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="bg-[#F8FAFC] min-h-screen pt-24 pb-16 md:pb-24">
      <div className="editorial-container">
        <SectionLabel>Collection</SectionLabel>
        <motion.h1
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="font-display text-display-md text-slate-900 mb-4 font-bold tracking-tight"
        >
          {city ? `Spaces in ${city}` : "All Spaces"}
        </motion.h1>
        <motion.p
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={1}
          className="text-slate-500 mb-10 max-w-lg font-light text-sm sm:text-base"
        >
          Hand-picked PGs, rooms, and flats — each listing verified for trust, direct owner contact, and zero brokerage.
        </motion.p>

        <form
          className="flex gap-3 mb-12 max-w-md bg-white p-2 rounded-2xl border border-slate-200/80 shadow-sm"
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <input
            className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-5 py-3 text-slate-900 placeholder:text-slate-400 focus:border-[#0056D6] focus:ring-1 focus:ring-[#0056D6]/20 transition-all text-xs font-semibold outline-none min-h-[44px]"
            placeholder="Filter by city (e.g. Noida)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="City filter"
          />
          <button
            type="submit"
            className="bg-[#0056D6] hover:bg-[#1D4ED8] text-white px-6 rounded-xl font-bold transition-all text-xs tracking-wider uppercase min-h-[44px]"
          >
            Filter
          </button>
        </form>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="bg-white border border-slate-200/60 rounded-3xl p-12 text-center max-w-md shadow-sm">
            <span className="text-3xl block mb-4">🏠</span>
            <p className="text-slate-700 font-bold text-sm">No spaces found matching your query.</p>
            <p className="text-slate-400 text-xs mt-1.5 font-light">Try searching for other popular cities like Noida, Hyderabad, or Pune.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {listings.map((l, i) => (
              <ListingCardPremium key={l.id} listing={l} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense fallback={<div className="p-20 text-mist">Loading collection…</div>}>
      <ListingsContent />
    </Suspense>
  );
}

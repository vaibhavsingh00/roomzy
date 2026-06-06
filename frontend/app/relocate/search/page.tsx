"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { RemoteSearchBar } from "@/components/relocate/RemoteSearchBar";
import { ListingCardPremium, ListingSummary } from "@/components/listings/ListingCardPremium";
import { SectionLabel } from "@/components/ui/SectionLabel";

function SearchContent() {
  const params = useSearchParams();
  const [listings, setListings] = useState<ListingSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    city: params.get("city") ?? "",
    maxRent: params.get("maxRent") ?? "",
    locality: "",
    foodIncluded: false,
    furnished: false,
    verifiedOwners: false,
    virtualTourOnly: params.get("virtualTourOnly") === "true",
    remoteBookingOnly: true,
    maxMetroDistanceKm: "",
  });

  const load = async () => {
    setLoading(true);
    const q = new URLSearchParams();
    const query = params.get("q");
    if (query) q.set("q", query);
    if (filters.city) q.set("city", filters.city);
    if (filters.maxRent) q.set("maxRent", filters.maxRent);
    if (filters.locality) q.set("locality", filters.locality);
    if (filters.foodIncluded) q.set("foodIncluded", "true");
    if (filters.furnished) q.set("furnished", "true");
    if (filters.verifiedOwners) q.set("verifiedOwners", "true");
    if (filters.virtualTourOnly) q.set("virtualTourOnly", "true");
    if (filters.remoteBookingOnly) q.set("remoteBookingOnly", "true");
    if (filters.maxMetroDistanceKm) q.set("maxMetroDistanceKm", filters.maxMetroDistanceKm);

    try {
      const res = await api<{ listings: ListingSummary[] }>(`/remote/search?${q}`);
      setListings(
        res.listings.map((l) => {
          const raw = l as ListingSummary & { _id?: string };
          return { ...l, id: String(raw.id ?? raw._id ?? "") };
        })
      );
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFilters((f) => ({
      ...f,
      city: params.get("city") ?? f.city,
      maxRent: params.get("maxRent") ?? f.maxRent,
    }));
  }, [params]);

  useEffect(() => {
    load();
  }, [params, filters]);

  return (
    <div className="bg-ink min-h-screen pt-24 pb-24">
      <div className="editorial-container">
        <Link href="/relocate" className="text-mist text-sm hover:text-gold">
          ← Remote search
        </Link>
        <SectionLabel>Remote discovery</SectionLabel>
        <h1 className="font-display text-display-md text-snow mt-2 mb-8">
          Search rooms in another city
        </h1>

        <RemoteSearchBar />

        <div className="glass-panel rounded-2xl p-6 mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            placeholder="City"
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            className="bg-ink border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[44px]"
          />
          <input
            placeholder="Locality"
            value={filters.locality}
            onChange={(e) => setFilters({ ...filters, locality: e.target.value })}
            className="bg-ink border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[44px]"
          />
          <input
            placeholder="Max budget ₹"
            type="number"
            value={filters.maxRent}
            onChange={(e) => setFilters({ ...filters, maxRent: e.target.value })}
            className="bg-ink border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[44px]"
          />
          <input
            placeholder="Max metro km"
            type="number"
            value={filters.maxMetroDistanceKm}
            onChange={(e) => setFilters({ ...filters, maxMetroDistanceKm: e.target.value })}
            className="bg-ink border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[44px]"
          />
          {[
            ["foodIncluded", "Food included"],
            ["furnished", "Furnished"],
            ["verifiedOwners", "Verified owners"],
            ["virtualTourOnly", "Virtual tour"],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm text-mist cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={filters[key as keyof typeof filters] as boolean}
                onChange={(e) =>
                  setFilters({ ...filters, [key]: e.target.checked })
                }
                className="accent-gold w-4 h-4"
              />
              {label}
            </label>
          ))}
        </div>

        <div className="mt-12">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="aspect-[4/5] rounded-2xl bg-ink-soft animate-pulse" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <p className="text-mist">No rooms match. Try another city or filters.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((l, i) => (
                <ListingCardPremium key={l.id} listing={l} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RemoteSearchPage() {
  return (
    <Suspense fallback={<div className="p-20 text-mist">Loading search…</div>}>
      <SearchContent />
    </Suspense>
  );
}

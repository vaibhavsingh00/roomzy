"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { SectionLabel } from "@/components/ui/SectionLabel";

interface CompareRow {
  city: string;
  liveAvgRent: number;
  safetyScore: number;
  connectivityScore: number;
  costOfLivingIndex: number;
  listingCount: number;
}

export default function CompareCitiesPage() {
  const [selected, setSelected] = useState<string[]>(["Noida", "Bangalore"]);
  const [rows, setRows] = useState<CompareRow[]>([]);
  const [loading, setLoading] = useState(false);

  const compare = async () => {
    if (selected.length < 2) return;
    setLoading(true);
    try {
      const res = await api<{ comparison: CompareRow[] }>("/remote/compare", {
        method: "POST",
        body: JSON.stringify({ cities: selected }),
      });
      setRows(res.comparison);
    } finally {
      setLoading(false);
    }
  };

  const toggle = (city: string) => {
    setSelected((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city].slice(0, 5)
    );
  };

  const OPTIONS = ["Noida", "Bangalore", "Pune", "Hyderabad", "Mumbai", "Delhi", "Jaipur", "Lucknow"];

  return (
    <div className="bg-ink min-h-screen pt-24 pb-24">
      <div className="editorial-container">
        <Link href="/relocate" className="text-mist text-sm hover:text-gold">
          ← Remote search
        </Link>
        <SectionLabel>Compare</SectionLabel>
        <h1 className="font-display text-display-md text-snow mt-2 mb-8">
          Compare cities
        </h1>

        <div className="flex flex-wrap gap-2 mb-6">
          {OPTIONS.map((c) => (
            <button
              key={c}
              onClick={() => toggle(c)}
              className={`px-4 py-2 rounded-full text-sm min-h-[44px] ${
                selected.includes(c) ? "bg-gold text-ink" : "border border-white/10 text-mist"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <button
          onClick={compare}
          disabled={loading || selected.length < 2}
          className="bg-gold text-ink px-8 py-3 rounded-full font-medium disabled:opacity-50 min-h-[48px]"
        >
          {loading ? "Comparing…" : "Compare rent & livability"}
        </button>

        {rows.length > 0 && (
          <div className="mt-12 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-mist border-b border-white/[0.06]">
                  <th className="py-3 pr-4">City</th>
                  <th className="py-3 pr-4">Live avg rent</th>
                  <th className="py-3 pr-4">Safety</th>
                  <th className="py-3 pr-4">Connectivity</th>
                  <th className="py-3 pr-4">Cost index</th>
                  <th className="py-3">Listings</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.city} className="border-b border-white/[0.04] text-snow">
                    <td className="py-4 font-display text-lg">{r.city}</td>
                    <td className="py-4 text-gold">₹{r.liveAvgRent}</td>
                    <td className="py-4">{r.safetyScore}/10</td>
                    <td className="py-4">{r.connectivityScore}/10</td>
                    <td className="py-4">{r.costOfLivingIndex}</td>
                    <td className="py-4">{r.listingCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

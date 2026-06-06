"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { api } from "@/lib/api";

const EXAMPLES = [
  "Rooms in Noida under ₹8000",
  "PG near Sector 62 Noida",
  "PG near Infosys Pune",
  "Rooms near Bangalore IT Park",
];

interface Props {
  large?: boolean;
}

export function RemoteSearchBar({ large }: Props) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const submit = async (q?: string) => {
    const text = (q ?? query).trim();
    if (!text) return;
    setLoading(true);
    try {
      const res = await api<{ parsed: { city?: string; maxRent?: number } }>(
        "/remote/smart-search",
        { method: "POST", body: JSON.stringify({ query: text }) }
      );
      const params = new URLSearchParams({ q: text });
      if (res.parsed?.city) params.set("city", res.parsed.city);
      if (res.parsed?.maxRent) params.set("maxRent", String(res.parsed.maxRent));
      router.push(`/relocate/search?${params}`);
    } catch {
      router.push(`/relocate/search?q=${encodeURIComponent(text)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={large ? "w-full max-w-2xl" : "w-full"}>
      <div
        className={`flex gap-2 glass-panel rounded-2xl p-2 ${
          large ? "shadow-luxe" : ""
        }`}
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Search rooms in another city…"
          aria-label="Remote city search"
          className={`flex-1 bg-transparent px-4 text-snow placeholder:text-mist focus:outline-none ${
            large ? "py-4 text-lg" : "py-3"
          }`}
        />
        <button
          onClick={() => submit()}
          disabled={loading}
          className="bg-gold text-ink px-6 rounded-xl font-medium hover:brightness-110 disabled:opacity-50 min-h-[48px] shrink-0"
        >
          {loading ? "…" : "Search"}
        </button>
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => {
              setQuery(ex);
              submit(ex);
            }}
            className="text-xs text-mist border border-white/[0.08] rounded-full px-3 py-2 hover:border-gold/30 hover:text-gold transition-colors"
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}

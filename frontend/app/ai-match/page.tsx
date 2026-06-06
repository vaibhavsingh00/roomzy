"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { api, getToken } from "@/lib/api";
import { MatchResultCard, MatchResult } from "@/components/ai/MatchResultCard";
import { MatchResultCardSkeleton } from "@/components/ai/MatchResultCardSkeleton";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

const EXAMPLES = [
  "Mujhe Noida Sector 62 me ₹8000 ke andar food wala PG chahiye",
  "Need a room near Infosys Pune under ₹10000",
  "Looking for a quiet room near metro in Bangalore",
  "PG for CAT preparation with peaceful surroundings",
];

interface ParsedQuery {
  city?: string;
  maxBudget?: number;
  foodIncluded?: boolean;
  nearMetro?: boolean;
}

export default function AiMatchPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [parsed, setParsed] = useState<ParsedQuery | null>(null);

  const search = useCallback(async (q?: string) => {
    const text = (q ?? query).trim();
    if (!text) return;
    setLoading(true);
    setMatches([]);
    try {
      const headers: HeadersInit = { "Content-Type": "application/json" };
      const token = getToken();
      if (token) {
        (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
      }
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"}/ai/match-rooms`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({ query: text, limit: 10 }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Match failed");
      setMatches(data.matches ?? []);
      setParsed(data.parsed ?? null);
      setQuery(text);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }, [query]);

  const loadRecommendations = useCallback(async () => {
    if (!getToken()) return;
    setLoading(true);
    try {
      const res = await api<{ matches: MatchResult[] }>("/ai/recommendations");
      setMatches(res.matches ?? []);
      setParsed(null);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="bg-ink min-h-screen">
      <section className="pt-28 pb-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-mesh" />
        <div className="editorial-container relative">
          <SectionLabel>AI Room Match</SectionLabel>
          <motion.h1
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="font-display text-display-md text-snow max-w-2xl"
          >
            Find your perfect room —{" "}
            <span className="text-gradient-gold">not just a list</span>
          </motion.h1>
          <motion.p
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={1}
            className="text-mist mt-4 max-w-lg"
          >
            Natural language search with dynamic match scores from budget, location,
            metro, food, safety, semantics, and your activity.
          </motion.p>
        </div>
      </section>

      <div className="editorial-container pb-24">
        <div className="glass-panel rounded-2xl p-3 flex gap-2 shadow-luxe max-w-3xl -mt-6 relative z-10">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Describe your ideal PG in Hindi or English…"
            className="flex-1 bg-transparent px-4 py-4 text-snow text-lg placeholder:text-mist focus:outline-none"
            aria-label="AI room match query"
          />
          <button
            onClick={() => search()}
            disabled={loading}
            className="bg-gold text-ink px-8 rounded-xl font-medium disabled:opacity-50 min-h-[52px]"
          >
            {loading ? "Matching…" : "Match"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-4 max-w-3xl">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => search(ex)}
              className="text-xs text-left text-mist border border-white/[0.08] rounded-full px-3 py-2 hover:border-gold/30 hover:text-gold"
            >
              {ex}
            </button>
          ))}
        </div>

        {getToken() && (
          <button
            onClick={loadRecommendations}
            className="mt-6 text-sm text-gold hover:underline"
          >
            Load personalized picks for me →
          </button>
        )}

        {parsed && (
          <p className="mt-8 text-sm text-mist">
            Understood:{" "}
            {[
              parsed.city,
              parsed.maxBudget ? `≤ ₹${parsed.maxBudget}` : null,
              parsed.foodIncluded ? "food" : null,
              parsed.nearMetro ? "near metro" : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}

        <div className="mt-10 space-y-6 max-w-4xl">
          {loading ? (
            [1, 2, 3].map((i) => <MatchResultCardSkeleton key={i} />)
          ) : (
            matches.map((m, i) => (
              <MatchResultCard key={m.listing.id} match={m} index={i} />
            ))
          )}
          {!loading && matches.length === 0 && query && (
            <p className="text-mist">No strong matches yet. Try broadening budget or city.</p>
          )}
        </div>

        <p className="mt-12 text-center text-sm text-mist">
          Also try{" "}
          <Link href="/roommate" className="text-gold hover:underline">
            AI Roommate Match
          </Link>{" "}
          ·{" "}
          <Link href="/relocate" className="text-gold hover:underline">
            Remote Search
          </Link>
        </p>
      </div>
    </div>
  );
}

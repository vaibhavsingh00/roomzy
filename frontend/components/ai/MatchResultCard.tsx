"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { memo } from "react";

export interface MatchResult {
  matchScore: number;
  reasons: string[];
  concerns: string[];
  listing: {
    id: string;
    title: string;
    rent: number;
    city: string;
    locality?: string;
    images?: string[];
    foodIncluded?: boolean;
    nearestMetro?: string;
    metroDistanceKm?: number;
  };
}

export const MatchResultCard = memo(function MatchResultCard({ match, index }: { match: MatchResult; index: number }) {
  const img =
    match.listing.images?.[0] ??
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop";

  const scoreColor =
    match.matchScore >= 90
      ? "text-emerald-400"
      : match.matchScore >= 75
        ? "text-gold"
        : "text-mist";

  return (
    <motion.article
      initial={{ opacity: 0, y: 12, z: 0 }}
      animate={{ opacity: 1, y: 0, z: 0 }}
      transition={{ delay: index * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{ willChange: "transform, opacity" }}
      className="glass-panel rounded-2xl overflow-hidden flex flex-col md:flex-row"
    >
      <Link href={`/listings/${match.listing.id}`} className="relative w-full md:w-48 h-44 md:h-auto shrink-0" style={{ willChange: "transform" }}>
        <Image src={img} alt="" fill className="object-cover" sizes="200px" />
        <div
          className={`absolute top-3 left-3 font-display text-2xl font-bold bg-ink/80 backdrop-blur px-3 py-1 rounded-lg ${scoreColor}`}
        >
          {match.matchScore}%
        </div>
      </Link>
      <div className="p-5 flex-1 flex flex-col">
        <Link href={`/listings/${match.listing.id}`}>
          <h3 className="font-display text-xl text-snow hover:text-gold transition-colors">
            {match.listing.title}
          </h3>
        </Link>
        <p className="text-mist text-sm mt-1">
          {match.listing.city}
          {match.listing.locality ? ` · ${match.listing.locality}` : ""} · ₹
          {match.listing.rent.toLocaleString("en-IN")}/mo
        </p>

        {match.reasons.length > 0 && (
          <ul className="mt-4 space-y-1.5 flex-1">
            {match.reasons.map((r) => (
              <li key={r} className="text-sm text-snow/85 flex gap-2">
                <span className="text-emerald-400 shrink-0">✓</span>
                {r}
              </li>
            ))}
          </ul>
        )}

        {match.concerns.length > 0 && (
          <ul className="mt-3 space-y-1">
            {match.concerns.map((c) => (
              <li key={c} className="text-xs text-amber-200/80 flex gap-2">
                <span className="shrink-0">⚠</span>
                {c}
              </li>
            ))}
          </ul>
        )}

        <Link
          href={`/listings/${match.listing.id}`}
          className="mt-4 inline-flex justify-center bg-gold text-ink py-2.5 rounded-full text-sm font-medium min-h-[44px] items-center"
        >
          View listing
        </Link>
      </div>
    </motion.article>
  );
});


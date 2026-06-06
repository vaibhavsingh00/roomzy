"use client";

import { useState } from "react";
import Link from "next/link";
import { MapExplorer } from "@/components/relocate/MapExplorer";
import { SectionLabel } from "@/components/ui/SectionLabel";

const CITIES = ["Noida", "Bangalore", "Pune", "Hyderabad", "Mumbai", "Delhi"];

export default function MapExplorerPage() {
  const [city, setCity] = useState("Noida");

  return (
    <div className="bg-ink min-h-screen pt-24 pb-24">
      <div className="editorial-container">
        <Link href="/relocate" className="text-mist text-sm hover:text-gold">
          ← Remote search
        </Link>
        <SectionLabel>Map explorer</SectionLabel>
        <h1 className="font-display text-display-md text-snow mt-2 mb-6">
          Explore remotely
        </h1>
        <div className="flex flex-wrap gap-2 mb-8">
          {CITIES.map((c) => (
            <button
              key={c}
              onClick={() => setCity(c)}
              className={`px-4 py-2 rounded-full text-sm min-h-[44px] ${
                city === c ? "bg-gold text-ink" : "border border-white/10 text-mist"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <MapExplorer city={city} />
      </div>
    </div>
  );
}

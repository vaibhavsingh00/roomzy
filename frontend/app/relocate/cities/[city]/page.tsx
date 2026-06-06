"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ListingCardPremium, ListingSummary } from "@/components/listings/ListingCardPremium";

interface Insight {
  city: string;
  state: string;
  avgPgRent: number;
  avgRoomRent: number;
  studentAreas: string[];
  professionalAreas: string[];
  colleges: string[];
  itParks: string[];
  safetyScore: number;
  connectivityScore: number;
  costOfLivingIndex: number;
  metroLines: string[];
  foodScene: string;
  transportGuide: string;
  relocationSummary: string;
}

export default function CityInsightPage() {
  const { city: slug } = useParams<{ city: string }>();
  const [insight, setInsight] = useState<Insight | null>(null);
  const [listings, setListings] = useState<ListingSummary[]>([]);

  useEffect(() => {
    const cityName = slug.charAt(0).toUpperCase() + slug.slice(1);
    api<{ insight: Insight }>(`/remote/cities/${cityName}`).then((r) => setInsight(r.insight));
    api<{ listings: ListingSummary[] }>(
      `/remote/search?city=${encodeURIComponent(cityName)}&remoteBookingOnly=true&limit=6`
    ).then((r) =>
      setListings(
        r.listings.map((l) => {
          const raw = l as ListingSummary & { _id?: string };
          return { ...l, id: String(raw.id ?? raw._id ?? "") };
        })
      )
    );
  }, [slug]);

  if (!insight) {
    return <div className="p-20 text-mist text-center">Loading city insights…</div>;
  }

  return (
    <div className="bg-ink min-h-screen pt-24 pb-24">
      <div className="editorial-container">
        <Link href="/relocate" className="text-mist text-sm hover:text-gold">
          ← Remote search
        </Link>
        <SectionLabel>{insight.state}</SectionLabel>
        <h1 className="font-display text-display-md text-snow mt-2">{insight.city}</h1>
        <p className="text-mist mt-4 max-w-2xl leading-relaxed">{insight.relocationSummary}</p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
          {[
            { label: "Avg PG rent", value: `₹${insight.avgPgRent}` },
            { label: "Avg room rent", value: `₹${insight.avgRoomRent}` },
            { label: "Safety", value: `${insight.safetyScore}/10` },
            { label: "Connectivity", value: `${insight.connectivityScore}/10` },
          ].map((s) => (
            <div key={s.label} className="glass-panel rounded-xl p-5 text-center">
              <p className="text-xs text-mist uppercase tracking-wider">{s.label}</p>
              <p className="font-display text-2xl text-gold mt-2">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mt-12">
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="font-display text-lg text-snow mb-3">Student areas</h2>
            <p className="text-mist text-sm">{insight.studentAreas.join(" · ")}</p>
            <h2 className="font-display text-lg text-snow mt-6 mb-3">Professional areas</h2>
            <p className="text-mist text-sm">{insight.professionalAreas.join(" · ")}</p>
          </div>
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="font-display text-lg text-snow mb-3">Colleges & IT parks</h2>
            <p className="text-mist text-sm">{insight.colleges.join(" · ")}</p>
            <p className="text-mist text-sm mt-2">{insight.itParks.join(" · ")}</p>
            <h2 className="font-display text-lg text-snow mt-6 mb-3">Metro</h2>
            <p className="text-mist text-sm">{insight.metroLines.join(" · ")}</p>
          </div>
        </div>

        <p className="text-mist text-sm mt-8">{insight.foodScene}</p>
        <p className="text-mist text-sm mt-2">{insight.transportGuide}</p>

        <div className="flex gap-4 mt-10 flex-wrap">
          <MagneticButton href={`/relocate/search?city=${insight.city}`}>
            Search rooms in {insight.city}
          </MagneticButton>
          <MagneticButton href={`/relocate/map?city=${insight.city}`} variant="outline">
            Open map
          </MagneticButton>
          <MagneticButton href={`/relocate/checklist?city=${insight.city}`} variant="ghost">
            Checklist
          </MagneticButton>
        </div>

        {listings.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl text-snow mb-6">Remote-bookable PGs</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((l, i) => (
                <ListingCardPremium key={l.id} listing={l} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

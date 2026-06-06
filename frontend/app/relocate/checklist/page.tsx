"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { SectionLabel } from "@/components/ui/SectionLabel";

interface Checklist {
  city: string;
  documents: string[];
  financials: {
    securityDepositEstimate: number;
    firstMonthRentEstimate: number;
    suggestedBudgetBuffer: number;
  };
  transport: string;
  essentials: string[];
  localityTips: string[];
}

function ChecklistContent() {
  const params = useSearchParams();
  const [city, setCity] = useState(params.get("city") ?? "Noida");
  const [budget, setBudget] = useState("");
  const [data, setData] = useState<Checklist | null>(null);

  useEffect(() => {
    const q = new URLSearchParams({ city });
    if (budget) q.set("budget", budget);
    api<{ checklist: Checklist }>(`/remote/checklist?${q}`).then((r) => setData(r.checklist));
  }, [city, budget]);

  return (
    <div className="bg-ink min-h-screen pt-24 pb-24">
      <div className="editorial-container max-w-2xl">
        <Link href="/relocate" className="text-mist text-sm hover:text-gold">
          ← Remote search
        </Link>
        <SectionLabel>Relocation checklist</SectionLabel>
        <h1 className="font-display text-display-md text-snow mt-2 mb-8">
          Before you move
        </h1>

        <div className="flex gap-3 mb-10">
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="flex-1 bg-ink-soft border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[48px]"
            placeholder="Destination city"
          />
          <input
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            type="number"
            className="w-36 bg-ink-soft border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[48px]"
            placeholder="Budget ₹"
          />
        </div>

        {data && (
          <div className="space-y-8">
            <section className="glass-panel rounded-2xl p-6">
              <h2 className="font-display text-xl text-snow mb-4">Documents</h2>
              <ul className="space-y-2 text-mist">
                {data.documents.map((d) => (
                  <li key={d} className="flex gap-2">
                    <span className="text-gold">✓</span> {d}
                  </li>
                ))}
              </ul>
            </section>
            <section className="glass-panel rounded-2xl p-6">
              <h2 className="font-display text-xl text-snow mb-4">Financials</h2>
              <dl className="grid gap-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-mist">Security deposit</dt>
                  <dd className="text-gold">₹{data.financials.securityDepositEstimate.toLocaleString("en-IN")}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-mist">First month rent</dt>
                  <dd className="text-snow">₹{data.financials.firstMonthRentEstimate.toLocaleString("en-IN")}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-mist">Buffer suggested</dt>
                  <dd className="text-snow">₹{data.financials.suggestedBudgetBuffer.toLocaleString("en-IN")}</dd>
                </div>
              </dl>
            </section>
            <section className="glass-panel rounded-2xl p-6">
              <h2 className="font-display text-xl text-snow mb-2">Transport</h2>
              <p className="text-mist text-sm">{data.transport}</p>
            </section>
            <section className="glass-panel rounded-2xl p-6">
              <h2 className="font-display text-xl text-snow mb-4">Nearby essentials</h2>
              <ul className="text-mist text-sm space-y-1">
                {data.essentials.map((e) => (
                  <li key={e}>· {e}</li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChecklistPage() {
  return (
    <Suspense fallback={<div className="p-20 text-mist">Loading…</div>}>
      <ChecklistContent />
    </Suspense>
  );
}

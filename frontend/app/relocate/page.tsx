"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { RemoteSearchBar } from "@/components/relocate/RemoteSearchBar";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { fadeUp } from "@/lib/motion";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface City {
  city: string;
  slug: string;
  avgPgRent: number;
  safetyScore: number;
  connectivityScore: number;
}

const FEATURES = [
  {
    title: "Search any city remotely",
    desc: "Kanpur → Noida, Jaipur → Bangalore — discover before you move.",
    href: "/relocate/search",
  },
  {
    title: "AI relocation assistant",
    desc: "Areas, rent, metro, food, safety — personalized for your move.",
    href: "/relocate/assistant",
  },
  {
    title: "Map explorer",
    desc: "Metro, colleges, IT parks, and room density on one map.",
    href: "/relocate/map",
  },
  {
    title: "Compare cities",
    desc: "Rent, safety, connectivity, and cost of living side by side.",
    href: "/relocate/compare",
  },
  {
    title: "Virtual room tours",
    desc: "360° walkthroughs and video tours before you book.",
    href: "/relocate/search?virtualTourOnly=true",
  },
  {
    title: "Relocation checklist",
    desc: "Documents, deposits, transport — nothing missed.",
    href: "/relocate/checklist",
  },
];

export default function RelocateHubPage() {
  const [cities, setCities] = useState<City[]>([]);

  useEffect(() => {
    api<{ cities: City[] }>("/remote/cities").then((r) => setCities(r.cities.slice(0, 6)));
  }, []);

  return (
    <div className="bg-ink min-h-screen">
      <section className="relative pt-28 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-mesh" />
        <div className="editorial-container relative">
          <SectionLabel>Remote search mode</SectionLabel>
          <motion.h1
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="font-display text-display-md lg:text-display-lg text-snow max-w-3xl"
          >
            Search rooms in{" "}
            <span className="text-gradient-gold">another city</span>
          </motion.h1>
          <motion.p
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={1}
            className="text-mist text-lg mt-6 max-w-xl"
          >
            Students, interns, and professionals — explore PGs, compare cities, and book
            remotely before you relocate.
          </motion.p>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={2}
            className="mt-10"
          >
            <RemoteSearchBar large />
          </motion.div>
        </div>
      </section>

      <section className="editorial-container py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
            >
              <Link
                href={f.href}
                className="block glass-panel rounded-2xl p-6 h-full hover:border-gold/20 transition-colors group"
              >
                <h3 className="font-display text-xl text-snow group-hover:text-gold transition-colors">
                  {f.title}
                </h3>
                <p className="text-mist text-sm mt-2 leading-relaxed">{f.desc}</p>
                <span className="inline-block mt-4 text-gold text-sm">Explore →</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="editorial-container pb-24">
        <SectionLabel>Popular destinations</SectionLabel>
        <h2 className="font-display text-2xl text-snow mb-8">City insights</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cities.map((c) => (
            <Link
              key={c.slug}
              href={`/relocate/cities/${c.slug}`}
              className="glass-panel rounded-xl p-5 hover:border-gold/20 transition-colors"
            >
              <p className="font-display text-lg text-snow">{c.city}</p>
              <p className="text-gold text-sm mt-1">₹{c.avgPgRent}/mo avg</p>
              <p className="text-mist text-xs mt-2">
                Safety {c.safetyScore}/10 · Metro {c.connectivityScore}/10
              </p>
            </Link>
          ))}
        </div>
        <div className="mt-12 text-center">
          <MagneticButton href="/relocate/assistant" variant="outline">
            Ask relocation assistant
          </MagneticButton>
        </div>
      </section>
    </div>
  );
}

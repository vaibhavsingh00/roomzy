"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { memo } from "react";

export interface ListingSummary {
  id: string;
  title: string;
  city: string;
  rent: number;
  roomType: string;
  images: string[];
  averageRating: number;
  isFeatured?: boolean;
}

export const ListingCardPremium = memo(function ListingCardPremium({
  listing,
  index = 0,
}: {
  listing: ListingSummary;
  index?: number;
}) {
  const img =
    listing.images?.[0] ??
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, z: 0 }}
      whileInView={{ opacity: 1, y: 0, z: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{ willChange: "transform, opacity" }}
    >
      <Link
        href={`/listings/${listing.id}`}
        className="group block bg-white border border-slate-200/60 rounded-3xl overflow-hidden shadow-sm hover:shadow-md hover:border-[#0056D6]/30 transition-all duration-300"
      >
        {/* Card Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100" style={{ willChange: "transform" }}>
          <Image
            src={img}
            alt={listing.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          {listing.isFeatured && (
            <span className="absolute top-4 left-4 text-[9px] font-bold uppercase tracking-widest bg-[#0056D6] text-white px-2.5 py-1 rounded-lg shadow-sm">
              Featured Stays
            </span>
          )}
          <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm border border-slate-100 px-2.5 py-1 rounded-lg text-slate-800 font-bold text-[10px] flex items-center gap-1 shadow-sm">
            <span className="text-emerald-500">✓</span> Verified
          </div>
        </div>

        {/* Card Details */}
        <div className="p-5">
          <span className="inline-block text-[9px] font-bold uppercase tracking-widest text-[#0056D6] mb-1.5">
            {listing.city} · {listing.roomType === "pg" ? "PG Cabin" : listing.roomType === "room" ? "Co-Living Room" : "Flat / Apartment"}
          </span>
          
          <h3 className="font-display font-bold text-slate-800 group-hover:text-[#0056D6] transition-colors line-clamp-1 text-base leading-snug">
            {listing.title}
          </h3>

          <div className="w-full h-px bg-slate-100 my-3" />

          <div className="flex justify-between items-center">
            <div>
              <span className="block text-[8px] text-slate-400 font-bold uppercase tracking-wider leading-none">Starting From</span>
              <p className="text-[#0056D6] font-display font-bold text-base mt-0.5">
                ₹{listing.rent.toLocaleString("en-IN")}
                <span className="text-slate-400 text-xs font-normal font-sans">/mo</span>
              </p>
            </div>

            {listing.averageRating > 0 ? (
              <div className="flex items-center gap-1 bg-amber-50 border border-amber-100 px-2 py-1 rounded-lg text-amber-700 text-[10px] font-bold shadow-sm">
                <span>★</span>
                <span>{listing.averageRating.toFixed(1)}</span>
              </div>
            ) : (
              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-lg shadow-sm">
                No Brokerage
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
});



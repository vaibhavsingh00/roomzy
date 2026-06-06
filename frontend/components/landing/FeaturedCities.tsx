"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

interface City {
  city: string;
  image: string;
  spaces: number;
  description: string;
}

const cities: City[] = [
  {
    city: "Bangalore",
    image: "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?q=80&w=1200&auto=format&fit=crop",
    spaces: 3200,
    description: "Tech city vibes, silicon hub with premium verified stays",
  },
  {
    city: "Mumbai",
    image: "https://images.unsplash.com/photo-1566552881560-0be862a7c445?q=80&w=1200&auto=format&fit=crop",
    spaces: 2800,
    description: "Marine Drive skyline and bustling commercial hubs",
  },
  {
    city: "Delhi NCR",
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?q=80&w=1200&auto=format&fit=crop",
    spaces: 2100,
    description: "India Gate landscape and modern corporate sectors",
  },
];

// Fallback image helper for future cities added dynamically
const getCityImage = (cityName: string, providedImage?: string) => {
  if (providedImage) return providedImage;
  const name = cityName.toLowerCase();
  if (name.includes("bangalore")) {
    return "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?q=80&w=1200&auto=format&fit=crop";
  }
  if (name.includes("mumbai")) {
    return "https://images.unsplash.com/photo-1566552881560-0be862a7c445?q=80&w=1200&auto=format&fit=crop";
  }
  if (name.includes("delhi") || name.includes("ncr")) {
    return "https://images.unsplash.com/photo-1587474260584-136574528ed5?q=80&w=1200&auto=format&fit=crop";
  }
  // Generic beautiful cityscape fallback
  return "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=1200&auto=format&fit=crop";
};

export function FeaturedCities() {
  return (
    <section className="py-20 bg-gradient-to-b from-white via-slate-50/65 to-white border-y border-slate-100/50" id="cities">
      <div className="editorial-container max-w-7xl mx-auto px-4 md:px-6">
        
        {/* Section Header */}
        <div className="mb-10 text-left">
          <SectionLabel>Curated Locations</SectionLabel>
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeUp}
            className="font-display text-display-md sm:text-display-lg text-slate-900 font-semibold tracking-tight leading-none mt-3"
          >
            Explore featured cities
          </motion.h2>
          <p className="text-sm text-slate-550 mt-3 max-w-lg leading-relaxed">
            Find the perfect rental property near prime commercial spaces, universities, and metro networks in India's top metropolitan cities.
          </p>
        </div>

        {/* Cities Grid: Desktop=3, Tablet=2, Mobile=1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {cities.map((city, i) => {
            const displayImage = getCityImage(city.city, city.image);
            return (
              <motion.div
                key={city.city}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                className="h-full"
              >
                <Link
                  href={`/listings?city=${encodeURIComponent(city.city)}`}
                  className="block relative w-full aspect-[16/9] rounded-[24px] overflow-hidden shadow-md shadow-slate-900/5 hover:shadow-xl hover:shadow-slate-900/10 transition-all duration-300 hover:-translate-y-1.5 group bg-slate-900 border border-slate-200/20"
                >
                  
                  {/* High Quality City Image */}
                  <Image
                    src={displayImage}
                    alt={`${city.city} Skyline`}
                    fill
                    loading="lazy"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />

                  {/* Airbnb style gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-opacity duration-300" />
                  
                  {/* Glassmorphic Stats Badge (Top-Right) */}
                  <div className="absolute top-4 right-4 bg-white/15 backdrop-blur-md border border-white/20 rounded-full px-3.5 py-1 text-[11px] font-bold text-white shadow-sm flex items-center gap-1.5 transition-colors duration-300 group-hover:bg-white/25">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{city.spaces.toLocaleString()} Spaces</span>
                  </div>

                  {/* Info Overlay (Bottom-Left) */}
                  <div className="absolute bottom-0 inset-x-0 p-5 md:p-6 flex flex-col justify-end items-start text-left">
                    <h3 className="font-display text-2xl font-bold text-white tracking-wide leading-tight">
                      {city.city}
                    </h3>
                    
                    <p className="text-xs text-white/80 mt-1 max-w-[90%] font-medium leading-normal line-clamp-1 group-hover:line-clamp-none transition-all duration-300">
                      {city.description}
                    </p>

                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white/90 group-hover:text-white mt-3.5 transition-colors">
                      <span>Discover</span>
                      <span className="transform translate-x-0 group-hover:translate-x-1.5 transition-transform duration-300">
                        →
                      </span>
                    </span>
                  </div>

                </Link>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

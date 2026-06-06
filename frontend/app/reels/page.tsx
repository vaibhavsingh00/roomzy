"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

interface ReelItem {
  id: string;
  ownerId: string;
  title: string;
  city: string;
  rent: number;
  images: string[];
  averageRating: number;
}

const FALLBACK_REELS: ReelItem[] = [
  {
    id: "1",
    ownerId: "6472f8832a829ba8d1844b20",
    title: "Skyline Studio PG",
    city: "Bangalore",
    rent: 14500,
    images: [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200&auto=format&fit=crop",
    ],
    averageRating: 4.8,
  },
  {
    id: "2",
    ownerId: "6472f8832a829ba8d1844b20",
    title: "Marine Drive Co-living",
    city: "Mumbai",
    rent: 22000,
    images: [
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=1200&auto=format&fit=crop",
    ],
    averageRating: 4.9,
  },
  {
    id: "3",
    ownerId: "6472f8832a829ba8d1844b20",
    title: "Cyber Hub Residency",
    city: "Gurgaon",
    rent: 18000,
    images: [
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop",
    ],
    averageRating: 4.7,
  },
];

function ActionButton({
  label,
  children,
  onClick,
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="flex flex-col items-center gap-1 min-w-[48px] min-h-[48px] justify-center text-snow/90 hover:text-gold transition-colors"
    >
      <span className="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-lg backdrop-blur-xl">
        {children}
      </span>
      <span className="text-[10px] tracking-wide">{label}</span>
    </button>
  );
}

export default function ReelsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [reels, setReels] = useState<ReelItem[]>(FALLBACK_REELS);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [offerOpen, setOfferOpen] = useState<string | null>(null);
  const [offerAmount, setOfferAmount] = useState("");

  useEffect(() => {
    api<{ listings: ReelItem[] }>("/listings?limit=20")
      .then((res) => {
        const mapped = res.listings
          .filter((l) => l.images?.length)
          .map((l) => ({
            id: String((l as ReelItem & { _id?: string }).id ?? (l as { _id?: string })._id ?? ""),
            ownerId: (l as any).ownerId || "6472f8832a829ba8d1844b20",
            title: l.title,
            city: l.city,
            rent: l.rent,
            images: l.images,
            averageRating: l.averageRating ?? 0,
          }));
        if (mapped.length > 0) setReels(mapped);
      })
      .catch(() => {});
  }, []);

  const toggleLike = useCallback((id: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSave = useCallback((id: string) => {
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (user) {
      api(`/listings/${id}/save`, { method: "POST" }).catch(() => {});
    }
  }, [user]);

  const share = async (reel: ReelItem) => {
    const url = `${window.location.origin}/listings/${reel.id}`;
    if (navigator.share) {
      await navigator.share({ title: reel.title, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  const sendOffer = async () => {
    if (!offerOpen || !offerAmount) return;
    if (!user) {
      window.location.href = "/login";
      return;
    }
    const activeReel = reels.find((r) => r.id === offerOpen);
    if (!activeReel) return;

    const loadId = toast.loading("Sending offer to owner...");
    try {
      await api("/messages", {
        method: "POST",
        body: JSON.stringify({
          receiverId: activeReel.ownerId,
          body: `Offer: I would like to propose a rent of ₹${Number(offerAmount).toLocaleString("en-IN")}/month for ${activeReel.title}.`,
          listingId: activeReel.id,
        }),
      });
      toast.success("Offer sent! Opening chat...");
      setOfferOpen(null);
      setOfferAmount("");
      window.location.href = `/chat?userId=${activeReel.ownerId}`;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send offer");
    } finally {
      toast.dismiss(loadId);
    }
  };

  return (
    <div className="fixed inset-0 bg-ink z-[60]">
      <Link
        href="/"
        className="absolute top-4 left-4 z-20 glass-panel rounded-full px-4 py-2 text-sm text-snow flex items-center gap-2 min-h-[44px]"
        style={{ top: "max(1rem, env(safe-area-inset-top))" }}
      >
        ← Back
      </Link>

      <div
        className="h-[100dvh] w-full overflow-y-scroll reel-snap scroll-smooth"
        role="feed"
        aria-label="Property reels"
        style={{ willChange: "scroll-position" }}
      >
        {reels.map((reel, index) => {
          const img = reel.images[0];
          const isLiked = liked.has(reel.id);
          const isSaved = saved.has(reel.id);

          return (
            <article
              key={reel.id}
              className="reel-slide relative h-[100dvh] w-full shrink-0"
            >
              <Image
                src={img}
                alt={reel.title}
                fill
                className="object-cover"
                priority={index === 0}
                loading={index === 0 ? undefined : "lazy"}
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/50" style={{ willChange: "opacity" }} />

              <div
                className="absolute right-3 flex flex-col gap-5 z-10"
                style={{ bottom: "calc(6rem + env(safe-area-inset-bottom))", willChange: "transform" }}
              >
                <ActionButton label="Like" onClick={() => toggleLike(reel.id)}>
                  <motion.span
                    animate={isLiked ? { scale: [1, 1.3, 1] } : {}}
                    className={isLiked ? "text-red-400" : ""}
                  >
                    {isLiked ? "♥" : "♡"}
                  </motion.span>
                </ActionButton>
                <ActionButton label="Save" onClick={() => toggleSave(reel.id)}>
                  {isSaved ? "★" : "☆"}
                </ActionButton>
                <ActionButton label="Share" onClick={() => share(reel)}>
                  ↗
                </ActionButton>
                <ActionButton
                  label="Chat"
                  onClick={() =>
                    user
                      ? (window.location.href = `/chat?userId=${reel.ownerId}`)
                      : (window.location.href = "/login")
                  }
                >
                  💬
                </ActionButton>
                <ActionButton label="Offer" onClick={() => setOfferOpen(reel.id)}>
                  ₹
                </ActionButton>
              </div>

              <div
                className="absolute left-0 right-16 z-10 px-5"
                style={{ bottom: "calc(2rem + env(safe-area-inset-bottom))" }}
              >
                <p className="text-gold text-xs uppercase tracking-widest mb-2">
                  {reel.city} · ★ {reel.averageRating || "New"}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl text-snow">
                  {reel.title}
                </h2>
                <p className="text-snow/80 mt-2 text-lg">
                  ₹{reel.rent.toLocaleString("en-IN")}
                  <span className="text-mist text-sm"> / month</span>
                </p>
                <Link
                  href={`/listings/${reel.id}`}
                  className="inline-block mt-4 bg-gold text-ink font-medium px-6 py-3 rounded-full text-sm min-h-[48px] leading-[24px]"
                >
                  View & unlock contact
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <AnimatePresence>
        {offerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-ink/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
            onClick={() => setOfferOpen(null)}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-2xl p-6 w-full max-w-md"
            >
              <h3 className="font-display text-xl text-snow mb-2">Make an offer</h3>
              <p className="text-mist text-sm mb-4">
                Propose a monthly rent to the owner. They&apos;ll respond in chat.
              </p>
              <input
                type="number"
                placeholder="Your offer (₹/month)"
                value={offerAmount}
                onChange={(e) => setOfferAmount(e.target.value)}
                className="w-full bg-ink border border-white/10 rounded-xl px-4 py-3 text-snow mb-4"
              />
              <button
                onClick={sendOffer}
                className="w-full bg-gold text-ink py-3 rounded-xl font-medium min-h-[48px]"
              >
                Send offer
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

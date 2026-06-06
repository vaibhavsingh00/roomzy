"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { api, getToken } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";
import Image from "next/image";

interface Booking {
  _id: string;
  type: string;
  status: string;
  scheduledAt: string;
  listingId: {
    _id: string;
    title: string;
    images?: string[];
    rent: number;
    city: string;
  } | null;
}

interface SavedListing {
  id: string;
  title: string;
  rent: number;
  city: string;
  images: string[];
}

interface RoommateMatch {
  userId: string;
  name: string;
  compatibilityScore: number;
  reasons: string[];
  concerns: string[];
}

export default function TenantDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<"bookings" | "wishlist" | "roommates">("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [savedListings, setSavedListings] = useState<SavedListing[]>([]);
  const [roommateMatches, setRoommateMatches] = useState<RoommateMatch[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [loadingSaved, setLoadingSaved] = useState(true);
  const [loadingRoommates, setLoadingRoommates] = useState(true);

  // Review Modal State
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [cleanliness, setCleanliness] = useState(5);
  const [foodQuality, setFoodQuality] = useState(5);
  const [safety, setSafety] = useState(5);
  const [ownerBehaviour, setOwnerBehaviour] = useState(5);
  const [internetQuality, setInternetQuality] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "seeker")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  // Fetch Bookings
  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const res = await api<{ bookings: Booking[] }>("/bookings/mine");
      setBookings(res.bookings || []);
    } catch (err) {
      toast.error("Failed to load bookings");
    } finally {
      setLoadingBookings(false);
    }
  };

  // Fetch Saved Listings
  const fetchSavedListings = async () => {
    if (!user) return;
    setLoadingSaved(true);
    try {
      const savedIds = (user as any).savedListings || [];
      const details = await Promise.all(
        savedIds.map(async (id: string) => {
          try {
            const r = await api<{ listing: any }>(`/listings/${id}`);
            return r.listing;
          } catch {
            return null;
          }
        })
      );
      setSavedListings(details.filter(Boolean));
    } catch {
      toast.error("Failed to load saved spaces");
    } finally {
      setLoadingSaved(false);
    }
  };

  // Fetch Roommate Matches
  const fetchRoommates = async () => {
    setLoadingRoommates(true);
    try {
      const res = await api<{ matches: RoommateMatch[] }>("/ai/roommate-matches");
      setRoommateMatches(res.matches || []);
    } catch {
      // Roommate profile might not be active, which is fine
      setRoommateMatches([]);
    } finally {
      setLoadingRoommates(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchBookings();
      fetchSavedListings();
      fetchRoommates();
    }
  }, [user]);

  const removeSaved = async (id: string) => {
    try {
      await api(`/listings/${id}/save`, { method: "POST" });
      setSavedListings((prev) => prev.filter((item) => item.id !== id));
      toast.success("Removed space from saved list");
    } catch {
      toast.error("Failed to remove space");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBookingId) return;

    setSubmittingReview(true);
    const loadId = toast.loading("Submitting review...");
    try {
      await api("/reviews", {
        method: "POST",
        body: JSON.stringify({
          bookingId: reviewBookingId,
          ratings: {
            cleanliness,
            foodQuality,
            safety,
            ownerBehaviour,
            internetQuality,
          },
          comment: comment || undefined,
        }),
      });
      toast.success("Thank you for your rating & feedback!");
      setReviewBookingId(null);
      // Reset values
      setComment("");
      setCleanliness(5);
      setFoodQuality(5);
      setSafety(5);
      setOwnerBehaviour(5);
      setInternetQuality(5);
      fetchBookings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to post review");
    } finally {
      toast.dismiss(loadId);
      setSubmittingReview(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center text-mist">
        Loading Roomzy profile…
      </div>
    );
  }

  const activeSubscription = user.seekerSubscription as { planId?: string } | undefined;

  return (
    <div className="bg-ink min-h-screen pt-24 pb-24 text-left">
      <div className="editorial-container max-w-5xl">
        {/* Welcome Section */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/[0.06]">
          <div>
            <SectionLabel>Tenant Dashboard</SectionLabel>
            <h1 className="font-display text-display-md text-snow font-bold leading-tight">
              Hello, {user.name}
            </h1>
            <p className="text-mist text-sm mt-1">
              Space Seeker &middot; {user.email}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {/* Quick Status Cards */}
            <div className="bg-white/5 border border-white/[0.08] rounded-2xl px-5 py-3">
              <span className="text-[10px] text-mist font-bold uppercase tracking-wider block">Remaining Unlocks</span>
              <p className="font-display text-xl text-gold mt-1">
                {user.freeTrial?.remaining ?? 0} Unlocks
              </p>
            </div>
            <div className="bg-white/5 border border-white/[0.08] rounded-2xl px-5 py-3">
              <span className="text-[10px] text-mist font-bold uppercase tracking-wider block">Active Membership</span>
              <p className="font-display text-xl text-snow mt-1 uppercase tracking-wide">
                {activeSubscription?.planId ?? "Free Trial"}
              </p>
            </div>
          </div>
        </div>

        {/* Tab Headers */}
        <div className="flex border-b border-white/[0.06] mb-8 overflow-x-auto gap-2 scrollbar-none">
          {[
            { id: "bookings", label: "My Bookings" },
            { id: "wishlist", label: "Saved Spaces" },
            { id: "roommates", label: "Roommate Matches" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-3 font-display font-semibold text-sm uppercase tracking-wider border-b-2 transition-all min-h-[44px] shrink-0 ${
                activeTab === tab.id
                  ? "border-gold text-gold"
                  : "border-transparent text-mist hover:text-snow"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="min-h-[40vh]">
          {/* TAB 1: BOOKINGS */}
          {activeTab === "bookings" && (
            <div className="space-y-4">
              {loadingBookings ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-32 rounded-2xl bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : bookings.length === 0 ? (
                <div className="glass-panel rounded-3xl p-12 text-center max-w-md mx-auto">
                  <span className="text-3xl block mb-4">📅</span>
                  <p className="text-snow font-bold text-sm">No scheduled visits yet.</p>
                  <p className="text-mist text-xs mt-1.5 font-light">Explore premium verified spaces across cities and book a virtual or physical visit today!</p>
                  <Link href="/listings" className="mt-6 inline-block bg-gold text-ink font-bold px-6 py-3 rounded-full text-xs uppercase tracking-wider">
                    Browse Listings
                  </Link>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {bookings.map((b) => (
                    <div key={b._id} className="glass-panel rounded-2xl p-5 border border-white/[0.06] flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-4 mb-3">
                          <h3 className="font-display font-bold text-snow leading-snug">
                            {b.listingId?.title || "Luxury Accommodation"}
                          </h3>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg shrink-0 ${
                            b.status === "confirmed"
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : b.status === "pending"
                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                : "bg-white/10 text-mist"
                          }`}>
                            {b.status}
                          </span>
                        </div>

                        <p className="text-mist text-xs">
                          Type: <span className="text-snow font-medium capitalize">{b.type.replace("_", " ")}</span>
                        </p>
                        <p className="text-mist text-xs mt-1">
                          Date: <span className="text-snow font-medium">{new Date(b.scheduledAt).toLocaleString()}</span>
                        </p>
                        {b.listingId?.city && (
                          <p className="text-mist text-xs mt-1">
                            City: <span className="text-snow font-medium">{b.listingId.city}</span>
                          </p>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/[0.04] flex items-center justify-between">
                        <Link href={`/listings/${b.listingId?._id}`} className="text-xs text-gold hover:underline">
                          View details
                        </Link>
                        {b.status === "completed" && (
                          <button
                            onClick={() => setReviewBookingId(b._id)}
                            className="bg-gold hover:bg-gold/90 text-ink text-xs font-bold py-2 px-4 rounded-full"
                          >
                            Leave review
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: WISHLIST */}
          {activeTab === "wishlist" && (
            <div className="space-y-4">
              {loadingSaved ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="aspect-[4/5] rounded-3xl bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : savedListings.length === 0 ? (
                <div className="glass-panel rounded-3xl p-12 text-center max-w-md mx-auto">
                  <span className="text-3xl block mb-4">★</span>
                  <p className="text-snow font-bold text-sm">Your wishlist is empty.</p>
                  <p className="text-mist text-xs mt-1.5 font-light">Tap the Save Listing star on your favorite properties to save them for easy reference here.</p>
                  <Link href="/listings" className="mt-6 inline-block bg-gold text-ink font-bold px-6 py-3 rounded-full text-xs uppercase tracking-wider">
                    Explore Rooms
                  </Link>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedListings.map((l) => (
                    <div key={l.id} className="glass-panel rounded-2xl overflow-hidden border border-white/[0.06] flex flex-col justify-between group">
                      <div className="relative aspect-[4/3] bg-slate-800">
                        <Image
                          src={l.images?.[0] || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop"}
                          alt=""
                          fill
                          className="object-cover transition-transform duration-75 group-hover:scale-102"
                        />
                        <button
                          onClick={() => removeSaved(l.id)}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-950/85 flex items-center justify-center text-red-400 hover:text-red-300 font-bold transition-all text-xs"
                          aria-label="Remove space"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="text-[9px] font-bold text-gold uppercase tracking-wider">{l.city}</span>
                          <h3 className="font-display font-bold text-snow group-hover:text-gold transition-colors line-clamp-1 text-sm mt-1">
                            {l.title}
                          </h3>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/[0.04] flex items-center justify-between">
                          <p className="text-gold font-display font-bold text-sm">
                            ₹{l.rent.toLocaleString("en-IN")}
                            <span className="text-mist text-[10px] font-normal">/mo</span>
                          </p>
                          <Link href={`/listings/${l.id}`} className="text-xs text-snow hover:underline font-semibold">
                            View details
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ROOMMATE MATCHES */}
          {activeTab === "roommates" && (
            <div className="space-y-4">
              {loadingRoommates ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-32 rounded-2xl bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : roommateMatches.length === 0 ? (
                <div className="glass-panel rounded-3xl p-12 text-center max-w-md mx-auto">
                  <span className="text-3xl block mb-4">👥</span>
                  <p className="text-snow font-bold text-sm">No roommate matches yet.</p>
                  <p className="text-mist text-xs mt-1.5 font-light">Set up or active your Roommate Profile and lifestyle preferences to find highly compatible roommates instantly.</p>
                  <Link href="/roommate" className="mt-6 inline-block bg-gold text-ink font-bold px-6 py-3 rounded-full text-xs uppercase tracking-wider">
                    Set Up Profile
                  </Link>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {roommateMatches.map((m) => (
                    <div key={m.userId} className="glass-panel rounded-2xl p-5 border border-white/[0.06] flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-4 mb-4">
                          <div>
                            <h3 className="font-display font-bold text-snow text-lg leading-tight">
                              {m.name}
                            </h3>
                          </div>
                          <span className={`text-sm font-display font-bold px-3 py-1 rounded-full shrink-0 ${
                            m.compatibilityScore >= 85 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-gold/10 text-gold border border-gold/20"
                          }`}>
                            {m.compatibilityScore}% Match
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {m.reasons.slice(0, 3).map((r) => (
                            <p key={r} className="text-xs text-snow/90 flex gap-2">
                              <span className="text-emerald-400">✓</span> {r}
                            </p>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-white/[0.04] flex items-center justify-between">
                        <Link href="/roommate" className="text-xs text-mist hover:underline">
                          Modify preferences
                        </Link>
                        <Link
                          href={`/chat?userId=${m.userId}`}
                          className="bg-gold hover:bg-gold/90 text-ink text-xs font-bold py-2 px-4.5 rounded-full"
                        >
                          Chat Direct
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* RATING REVIEW MODAL */}
      <AnimatePresence>
        {reviewBookingId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-ink/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setReviewBookingId(null)}
          >
            <motion.div
              initial={{ y: 50, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 50, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-[2.25rem] border border-white/10 p-6 sm:p-8 w-full max-w-lg overflow-y-auto max-h-[90vh]"
            >
              <h3 className="font-display font-semibold text-2xl text-snow mb-2">Write Review</h3>
              <p className="text-mist text-xs mb-6">
                Your rating helps verified owners improve their standard of living.
              </p>

              <form onSubmit={handleReviewSubmit} className="space-y-5">
                {[
                  { state: cleanliness, setter: setCleanliness, label: "Cleanliness & Hygiene" },
                  { state: foodQuality, setter: setFoodQuality, label: "Food Quality & Taste" },
                  { state: safety, setter: setSafety, label: "Safety & Gated Security" },
                  { state: ownerBehaviour, setter: setOwnerBehaviour, label: "Owner Behaviour & Support" },
                  { state: internetQuality, setter: setInternetQuality, label: "Internet & WiFi Reliability" },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center bg-white/5 border border-white/[0.04] p-3 rounded-2xl">
                    <span className="text-xs font-bold text-snow/90 uppercase tracking-wide">{row.label}</span>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => row.setter(star)}
                          className={`text-lg transition-transform active:scale-95 ${
                            star <= row.state ? "text-gold" : "text-white/20"
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <label className="block text-left mt-2">
                  <span className="text-[10px] text-mist font-bold uppercase tracking-wider block mb-2">Comment / Review Text</span>
                  <textarea
                    rows={3}
                    placeholder="Share your stay experience details..."
                    className="w-full bg-ink border border-white/10 rounded-xl px-4 py-3 text-sm text-snow placeholder:text-snow/35 focus:border-gold transition-all outline-none"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </label>

                <div className="flex gap-3.5 pt-4">
                  <button
                    type="button"
                    onClick={() => setReviewBookingId(null)}
                    className="flex-1 border border-white/10 text-mist text-xs font-bold py-3 rounded-full hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="flex-1 bg-gold text-ink text-xs font-bold py-3 rounded-full hover:bg-gold/90 disabled:opacity-50"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

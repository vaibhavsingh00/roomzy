"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { api, getToken } from "@/lib/api";
import { ContactUnlockPanel } from "@/components/ContactUnlockPanel";
import { useAuth } from "@/lib/auth";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { useToast } from "@/components/ui/Toast";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

interface ListingDetail {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  rent: number;
  deposit: number;
  city: string;
  address: string;
  amenities: string[];
  images: string[];
  averageRating: number;
  reviewCount: number;
  contactUnlocked?: boolean;
  maskedPhone?: string;
  maskedWhatsApp?: string;
  ownerPhone?: string;
  ownerWhatsApp?: string;
  virtualTourVideo?: string;
  virtualTour360Url?: string;
  hasVirtualTour?: boolean;
  remoteBookingEnabled?: boolean;
  nearestMetro?: string;
  locality?: string;
}

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [reviews, setReviews] = useState<{ averageScore: number; comment?: string }[]>([]);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingType, setBookingType] = useState<"visit" | "reserve" | "virtual_visit">("visit");
  const [advance, setAdvance] = useState(0);
  const [fromCity, setFromCity] = useState("");
  const [videoCallLink, setVideoCallLink] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    api<{ listing: ListingDetail }>(`/listings/${id}`).then((r) =>
      setListing({
        ...r.listing,
        id: (r.listing as ListingDetail & { _id?: string }).id ?? id,
      })
    );
    api<{ reviews: typeof reviews }>(`/reviews/listing/${id}`).then((r) =>
      setReviews(r.reviews)
    );
    if (getToken()) {
      api("/ai/track", {
        method: "POST",
        body: JSON.stringify({ type: "view_listing", listingId: id }),
      }).catch(() => {});
    }
  }, [id]);

  useEffect(() => {
    if (user && id) {
      const savedList = (user as any).savedListings || [];
      setIsSaved(savedList.includes(id));
    }
  }, [user, id]);

  const toggleSave = async () => {
    if (!user) return router.push("/login");
    const loadId = toast.loading(isSaved ? "Removing from Saved Spaces..." : "Saving space...");
    try {
      const res = await api<{ saved: boolean }>(`/listings/${id}/save`, {
        method: "POST",
      });
      setIsSaved(res.saved);
      toast.success(res.saved ? "Added to Saved Spaces!" : "Removed from Saved Spaces.");
    } catch {
      toast.error("Failed to update saved status.");
    } finally {
      toast.dismiss(loadId);
    }
  };

  const book = async () => {
    if (!user) return router.push("/login");
    if (!bookingDate) {
      toast.error("Please pick a date and time for booking");
      return;
    }
    const loadId = toast.loading("Submitting booking request...");
    try {
      const res = await api<{
        booking: { _id: string };
        order?: { id: string; amount: number };
      }>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          listingId: id,
          type: bookingType,
          scheduledAt: bookingDate,
          advanceAmountPaise: advance > 0 ? advance * 100 : 0,
          fromCity: fromCity || undefined,
          videoCallLink: videoCallLink || undefined,
          relocating: !!fromCity,
        }),
      });
      if (res.order && advance > 0) {
        toast.dismiss(loadId);
        toast.loading("Opening secure Razorpay portal...");
        await openRazorpayCheckout({
          orderId: res.order.id,
          amountPaise: Number(res.order.amount),
          title: "Booking advance",
          onSuccess: async (payment) => {
            const verifyLoad = toast.loading("Verifying payment transaction...");
            try {
              await api("/payments/verify", {
                method: "POST",
                body: JSON.stringify({
                  razorpay_order_id: payment.razorpay_order_id,
                  razorpay_payment_id: payment.razorpay_payment_id,
                  razorpay_signature: payment.razorpay_signature,
                }),
              });
              toast.success("Payment verified and booking requested!");
              router.push("/payments/success?type=booking");
            } catch {
              toast.error("Payment verification failed.");
            } finally {
              toast.dismiss(verifyLoad);
            }
          },
          onDismiss: () => {
            toast.error("Booking payment cancelled.");
            router.push("/payments/failure");
          },
        });
      } else {
        toast.dismiss(loadId);
        toast.success("Booking request sent to owner!");
        router.push("/tenant");
      }
    } catch (err) {
      toast.dismiss(loadId);
      toast.error(err instanceof Error ? err.message : "Failed to create booking");
    }
  };

  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center text-mist">
        Loading space…
      </div>
    );
  }

  const heroImg =
    listing.images?.[0] ??
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1600&auto=format&fit=crop";

  return (
    <div className="bg-ink min-h-screen">
      <div className="relative h-[50vh] md:h-[60vh]">
        <Image src={heroImg} alt={listing.title} fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="absolute bottom-0 editorial-container pb-8">
          <Link href="/listings" className="text-mist text-sm hover:text-gold mb-4 inline-block">
            ← Collection
          </Link>
          <motion.h1
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="font-display text-display-md text-snow max-w-3xl"
          >
            {listing.title}
          </motion.h1>
          <p className="text-mist mt-2">
            {listing.city} · ★ {listing.averageRating || "—"} ({listing.reviewCount} reviews)
          </p>
        </div>
      </div>

      <div className="editorial-container py-12 grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-10">
          {listing.images.length > 1 && (
            <div className="grid grid-cols-2 gap-3">
              {listing.images.slice(1, 5).map((img, i) => (
                <div key={i} className="relative aspect-[4/3] rounded-xl overflow-hidden">
                  <Image src={img} alt="" fill className="object-cover" sizes="50vw" />
                </div>
              ))}
            </div>
          )}
          <section>
            <SectionLabel>About</SectionLabel>
            <p className="text-snow/85 leading-relaxed whitespace-pre-wrap text-lg font-light">
              {listing.description}
            </p>
            <p className="mt-6 text-gold font-display text-2xl">
              ₹{listing.rent.toLocaleString("en-IN")}
              <span className="text-mist text-base font-body"> / month</span>
            </p>
            <p className="text-mist text-sm mt-1">
              Deposit ₹{listing.deposit.toLocaleString("en-IN")}
            </p>
          </section>
          {(listing.virtualTourVideo || listing.virtualTour360Url) && (
            <section className="glass-panel rounded-2xl p-6">
              <SectionLabel>Virtual tour</SectionLabel>
              {listing.virtualTourVideo && (
                <video
                  src={listing.virtualTourVideo}
                  controls
                  className="w-full rounded-xl mt-2 max-h-[400px] bg-ink"
                  playsInline
                />
              )}
              {listing.virtualTour360Url && (
                <a
                  href={listing.virtualTour360Url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block mt-4 text-gold text-sm hover:underline"
                >
                  Open 360° walkthrough →
                </a>
              )}
            </section>
          )}
          {listing.nearestMetro && (
            <p className="text-mist text-sm">
              Nearest metro: {listing.nearestMetro}
              {listing.locality ? ` · ${listing.locality}` : ""}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {listing.amenities?.map((a) => (
              <span
                key={a}
                className="text-xs uppercase tracking-wider border border-white/10 px-3 py-1.5 rounded-full text-mist"
              >
                {a}
              </span>
            ))}
          </div>
          <section>
            <SectionLabel>Reviews</SectionLabel>
            {reviews.length === 0 ? (
              <p className="text-mist">No reviews yet.</p>
            ) : (
              <ul className="space-y-4">
                {reviews.map((r, i) => (
                  <li key={i} className="glass-panel rounded-xl p-4">
                    <span className="text-gold">★ {r.averageScore}</span>
                    {r.comment && <p className="text-mist mt-2 text-sm">{r.comment}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <ContactUnlockPanel
            listingId={id}
            ownerId={listing.ownerId}
            maskedPhone={listing.maskedPhone}
            maskedWhatsApp={listing.maskedWhatsApp}
            contactUnlocked={listing.contactUnlocked}
            ownerPhone={listing.ownerPhone}
            ownerWhatsApp={listing.ownerWhatsApp}
          />
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <SectionLabel>Book</SectionLabel>
            <select
              className="w-full bg-ink border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[48px]"
              value={bookingType}
              onChange={(e) =>
                setBookingType(e.target.value as "visit" | "reserve" | "virtual_visit")
              }
            >
              <option value="visit">Schedule PG visit</option>
              <option value="virtual_visit">Virtual room visit (video call)</option>
              <option value="reserve">Reserve room remotely</option>
            </select>
            <input
              placeholder="Moving from (e.g. Kanpur)"
              className="w-full bg-ink border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[48px]"
              value={fromCity}
              onChange={(e) => setFromCity(e.target.value)}
            />
            {bookingType === "virtual_visit" && (
              <input
                placeholder="Video call link (optional)"
                className="w-full bg-ink border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[48px]"
                value={videoCallLink}
                onChange={(e) => setVideoCallLink(e.target.value)}
              />
            )}
            <input
              type="datetime-local"
              className="w-full bg-ink border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[48px]"
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
            />
            <input
              type="number"
              placeholder="Advance ₹ (optional)"
              className="w-full bg-ink border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[48px]"
              value={advance || ""}
              onChange={(e) => setAdvance(Number(e.target.value))}
            />
            <button
              onClick={book}
              className="w-full border border-gold/40 text-gold py-3 rounded-full hover:bg-gold/10 min-h-[48px]"
            >
              Request booking
            </button>
            <button
              onClick={toggleSave}
              className={`w-full py-3 rounded-full min-h-[48px] border transition-all duration-300 flex items-center justify-center gap-1.5 ${
                isSaved
                  ? "bg-gold text-ink border-gold"
                  : "border-white/10 hover:border-gold/40 text-mist hover:text-gold hover:bg-gold/5 bg-transparent"
              }`}
            >
              {isSaved ? "★ Saved in Wishlist" : "☆ Save Listing"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

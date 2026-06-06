"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function BookingsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
    api<{ bookings: Record<string, unknown>[] }>("/bookings/mine").then((r) =>
      setBookings(r.bookings)
    );
  }, [user, loading, router]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My bookings</h1>
      <ul className="space-y-3">
        {bookings.map((b) => (
          <li key={String(b._id)} className="border rounded-xl p-4 bg-white">
            <p className="font-medium">
              {(b.listingId as { title?: string })?.title ?? "Listing"} — {String(b.type)}
            </p>
            <p className="text-sm text-gray-500">
              {new Date(String(b.scheduledAt)).toLocaleString()} · Status:{" "}
              {String(b.status)}
            </p>
            {b.status === "completed" && (
              <button
                className="mt-2 text-sm text-brand-600"
                onClick={() => {
                  const rating = prompt("Rate 1-5 for cleanliness:");
                  if (!rating) return;
                  const n = Number(rating);
                  api("/reviews", {
                    method: "POST",
                    body: JSON.stringify({
                      bookingId: b._id,
                      ratings: {
                        cleanliness: n,
                        foodQuality: n,
                        safety: n,
                        ownerBehaviour: n,
                        internetQuality: n,
                      },
                    }),
                  }).then(() => alert("Review submitted"));
                }}
              >
                Leave review
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

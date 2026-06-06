"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface Payment {
  _id: string;
  amountPaise: number;
  status: string;
  purpose: string;
  createdAt: string;
}

export default function PaymentHistoryPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [subs, setSubs] = useState<unknown[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
    api<{ payments: Payment[] }>("/payments/history").then((r) => setPayments(r.payments));
    api<{ subscriptions: unknown[] }>("/payments/subscriptions").then((r) =>
      setSubs(r.subscriptions)
    );
  }, [user, loading, router]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Payment history</h1>
      <section className="mb-10">
        <h2 className="font-semibold mb-3">Subscriptions</h2>
        {subs.length === 0 ? (
          <p className="text-sm text-gray-500">No subscriptions yet.</p>
        ) : (
          <ul className="space-y-2">
            {(subs as { planId: string; status: string }[]).map((s, i) => (
              <li key={i} className="border rounded p-3 text-sm">
                {s.planId} — {s.status}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="font-semibold mb-3">Payments</h2>
        <ul className="space-y-2">
          {payments.map((p) => (
            <li key={p._id} className="border rounded p-3 flex justify-between text-sm">
              <span>
                {p.purpose} — {p.status}
              </span>
              <span>₹{(p.amountPaise / 100).toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

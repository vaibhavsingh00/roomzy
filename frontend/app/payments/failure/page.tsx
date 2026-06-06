"use client";

import Link from "next/link";

export default function PaymentFailurePage() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <div className="text-5xl mb-4">✕</div>
      <h1 className="text-2xl font-bold text-red-700 mb-2">Payment failed or cancelled</h1>
      <p className="text-gray-600 mb-8">No charges were completed. You can try again.</p>
      <Link href="/subscriptions" className="text-brand-600">
        Return to plans
      </Link>
    </div>
  );
}

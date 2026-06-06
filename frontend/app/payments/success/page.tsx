"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function PaymentSuccessPage() {
  const params = useSearchParams();
  const type = params.get("type") ?? "payment";

  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <div className="text-5xl mb-4">✓</div>
      <h1 className="text-2xl font-bold text-green-700 mb-2">Payment successful</h1>
      <p className="text-gray-600 mb-8">Your {type} has been processed securely.</p>
      <div className="flex flex-col gap-2">
        <Link href="/payments/history" className="text-brand-600">
          View payment history
        </Link>
        <Link href="/listings" className="text-brand-600">
          Back to listings
        </Link>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

export default function TermsOfServicePage() {
  return (
    <div className="bg-ink min-h-screen pt-24 pb-24 text-left">
      <div className="editorial-container max-w-3xl">
        <Link href="/" className="text-mist text-sm hover:text-gold">
          ← Home
        </Link>
        <SectionLabel>Legal Document</SectionLabel>
        <motion.h1
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="font-display text-display-md text-snow mt-2 mb-8 font-bold"
        >
          Terms of Service
        </motion.h1>

        <div className="space-y-6 text-mist leading-relaxed font-light text-sm">
          <p>Last Updated: May 31, 2026</p>
          
          <h2 className="font-display text-xl text-snow font-bold pt-4">1. Acceptance of Terms</h2>
          <p>
            Welcome to ROOMZY (owned by Vaibhav Singh). By accessing or using our platform, including searching for rooms, roommate matching, listing properties, or purchasing subscriptions, you agree to be bound by these Terms of Service.
          </p>

          <h2 className="font-display text-xl text-snow font-bold pt-4">2. Account Responsibility</h2>
          <p>
            You must provide accurate information during registration. Seekers are permitted a single personal account. Owners must provide proof of property verification when listing spaces. You are responsible for all activities conducted under your user credentials.
          </p>

          <h2 className="font-display text-xl text-snow font-bold pt-4">3. Bookings and Commission</h2>
          <p>
            Seekers can request virtual visits, physical visits, or remote reservations. Any advance booking payment processed through our Razorpay checkout is subject to a 5% platform commission on completed stays. Cancellations are subject to owner-defined policies.
          </p>

          <h2 className="font-display text-xl text-snow font-bold pt-4">4. Monetization & Subscription Plans</h2>
          <p>
            Registration grants 3 free contact unlocks. Monthly membership plans (Starter, Pro, Premium Plus) grant extended quotas or unlimited unlocks. Subscriptions are processed securely through Razorpay, are charged monthly, and can be cancelled any time. Refund requests are evaluated case-by-case.
          </p>

          <h2 className="font-display text-xl text-snow font-bold pt-4">5. Disclaimer of Liability</h2>
          <p>
            ROOMZY is a matchmaking marketplace. We facilitate communication between seekers and owners but do not inspect properties physically. Renters should inspect rooms personally before making deposit payments. ROOMZY is not liable for landlord-tenant disputes or property damages.
          </p>

          <div className="pt-8 border-t border-white/10 mt-10">
            <p className="text-xs text-slate-400">
              For any questions regarding these Terms, please contact support@roomzy.in
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

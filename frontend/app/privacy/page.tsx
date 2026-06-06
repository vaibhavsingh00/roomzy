"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fadeUp } from "@/lib/motion";

export default function PrivacyPolicyPage() {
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
          Privacy Policy
        </motion.h1>

        <div className="space-y-6 text-mist leading-relaxed font-light text-sm">
          <p>Last Updated: May 31, 2026</p>
          
          <h2 className="font-display text-xl text-snow font-bold pt-4">1. Information Collection</h2>
          <p>
            We collect personal details such as your name, email address, phone number, and location coordinates to verify your identity and listings. For roommate matching, we collect lifestyle preferences (dietary habits, cleanliness, sleep schedules) which you opt-in to share with matching seekers.
          </p>

          <h2 className="font-display text-xl text-snow font-bold pt-4">2. Payment Verification</h2>
          <p>
            Payment transactions, including subscriptions and booking deposits, are handled securely through Razorpay. We do not store full credit card details or bank passwords on our servers.
          </p>

          <h2 className="font-display text-xl text-snow font-bold pt-4">3. Contact Hiding & Masking</h2>
          <p>
            To prevent spam, owner phone numbers and WhatsApp links are masked. They are only revealed to seekers who unlock them via active quotas or direct payment unlocks.
          </p>

          <h2 className="font-display text-xl text-snow font-bold pt-4">4. Cookies and AI Tracking</h2>
          <p>
            We use local cookies to maintain session tokens and track listings viewed or saved to improve compatibility matches computed by the Roomzy recommendation service.
          </p>

          <h2 className="font-display text-xl text-snow font-bold pt-4">5. Information Sharing</h2>
          <p>
            We never sell your personal information to third parties. We share details between seekers and owners only once a contact unlock is verified or a booking visit is scheduled.
          </p>

          <div className="pt-8 border-t border-white/10 mt-10">
            <p className="text-xs text-slate-400">
              For privacy-related requests or data deletion, please email privacy@roomzy.in
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

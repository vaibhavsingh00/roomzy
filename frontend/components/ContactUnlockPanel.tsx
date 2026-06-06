"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { useAuth } from "@/lib/auth";

interface Props {
  listingId: string;
  ownerId?: string;
  maskedPhone?: string;
  maskedWhatsApp?: string;
  contactUnlocked?: boolean;
  ownerPhone?: string;
  ownerWhatsApp?: string;
}

export function ContactUnlockPanel({
  listingId,
  ownerId,
  maskedPhone,
  maskedWhatsApp,
  contactUnlocked: initialUnlocked,
  ownerPhone: initialPhone,
  ownerWhatsApp: initialWhatsApp,
}: Props) {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [unlocked, setUnlocked] = useState(!!initialUnlocked);
  const [phone, setPhone] = useState(initialPhone);
  const [whatsapp, setWhatsapp] = useState(initialWhatsApp);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUnlock = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await api<{
        unlocked: boolean;
        requiresPayment?: boolean;
        order?: { id: string; amount: number };
      }>(`/contact-unlocks/unlock/${listingId}`, { method: "POST" });

      if (result.unlocked) {
        const contact = await api<{ contact: { phone: string; whatsApp: string } }>(
          `/contact-unlocks/revealed/${listingId}`
        );
        setPhone(contact.contact.phone);
        setWhatsapp(contact.contact.whatsApp);
        setUnlocked(true);
        await refreshUser();
        return;
      }

      if (result.requiresPayment && result.order) {
        await openRazorpayCheckout({
          orderId: result.order.id,
          amountPaise: Number(result.order.amount),
          title: "Unlock owner contact",
          onSuccess: async (payment) => {
            await api("/payments/verify", {
              method: "POST",
              body: JSON.stringify({
                razorpay_order_id: payment.razorpay_order_id,
                razorpay_payment_id: payment.razorpay_payment_id,
                razorpay_signature: payment.razorpay_signature,
              }),
            });
            const contact = await api<{ contact: { phone: string; whatsApp: string } }>(
              `/contact-unlocks/revealed/${listingId}`
            );
            setPhone(contact.contact.phone);
            setWhatsapp(contact.contact.whatsApp);
            setUnlocked(true);
            router.push(`/payments/success?type=unlock&listing=${listingId}`);
          },
          onDismiss: () => router.push("/payments/failure"),
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unlock failed");
    } finally {
      setLoading(false);
    }
  };

  if (unlocked && phone) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-2xl p-6 border-gold/20"
      >
        <p className="text-gold text-xs uppercase tracking-widest mb-4">Contact unlocked</p>
        <p className="font-mono text-snow text-lg">{phone}</p>
        <p className="font-mono text-mist mt-2">{whatsapp}</p>
        <div className="flex gap-3 mt-6">
          <a
            href={`tel:${phone}`}
            className="flex-1 text-center bg-gold text-ink py-3 rounded-full font-medium min-h-[48px] leading-[48px]"
          >
            Call
          </a>
          <a
            href={`https://wa.me/${whatsapp?.replace(/\D/g, "")}`}
            target="_blank"
            rel="noreferrer"
            className="flex-1 text-center border border-gold/40 text-gold py-3 rounded-full min-h-[48px] leading-[46px]"
          >
            WhatsApp
          </a>
        </div>
        {ownerId && (
          <Link
            href={`/chat?userId=${ownerId}`}
            className="w-full text-center bg-white/10 hover:bg-white/15 border border-white/20 text-snow py-3 rounded-full font-medium min-h-[48px] leading-[48px] flex items-center justify-center gap-1.5 mt-3"
          >
            💬 Chat Direct
          </Link>
        )}
      </motion.div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-6">
      <p className="text-xs text-mist uppercase tracking-widest mb-4">Owner contact</p>
      {maskedPhone && <p className="font-mono text-snow/60 text-lg">{maskedPhone}</p>}
      {maskedWhatsApp && <p className="font-mono text-snow/40 mt-1">{maskedWhatsApp}</p>}
      {user?.freeTrial && (
        <p className="text-xs text-mist mt-4">
          Trial: {user.freeTrial.remaining} unlocks left
        </p>
      )}
      {error && (
        <p className="text-red-400 text-sm mt-3" role="alert">
          {error}
        </p>
      )}
      <button
        onClick={handleUnlock}
        disabled={loading}
        className="w-full mt-6 bg-gold text-ink font-medium py-3.5 rounded-full disabled:opacity-50 min-h-[48px]"
      >
        {loading ? "Processing…" : "Unlock contact"}
      </button>
    </div>
  );
}

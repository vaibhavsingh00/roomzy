"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import { fadeUp } from "@/lib/motion";

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "seeker" as "seeker" | "owner",
  });
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const loadId = toast.loading("Creating your Roomzy account...");
    try {
      const loggedUser = await register(form);
      toast.success(`Welcome to Roomzy, ${loggedUser.name}!`);
      toast.dismiss(loadId);
      
      if (loggedUser.role === "owner") {
        router.push("/owner");
      } else {
        router.push("/tenant");
      }
    } catch (err) {
      toast.dismiss(loadId);
      const errMsg = err instanceof Error ? err.message : "Registration failed";
      setError(errMsg);
      toast.error(errMsg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24 bg-[#FFFFFF]">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        className="w-full max-w-md"
      >
        <motion.p variants={fadeUp} custom={0} className="text-[#0056D6] text-xs uppercase tracking-[0.2em] mb-3 font-bold text-center">
          Join Roomzy
        </motion.p>
        <motion.h1 variants={fadeUp} custom={1} className="font-display text-display-md text-[#000000] mb-2 font-bold text-center">
          Create account
        </motion.h1>
        <motion.p variants={fadeUp} custom={2} className="text-[#000000]/60 text-xs font-semibold text-center mb-8">
          3 free contact unlocks included · 90-day trial
        </motion.p>

        <motion.form
          variants={fadeUp}
          custom={3}
          onSubmit={submit}
          className="bg-[#FFFFFF] border border-[#000000]/10 rounded-[2rem] p-8 sm:p-10 shadow-[0_12px_40px_rgba(0,0,0,0.06)] space-y-5"
        >
          {error && (
            <div className="p-4 bg-[#FFFFFF] border-2 border-[#0056D6] rounded-xl">
              <p className="text-[#000000] text-xs font-bold" role="alert">
                Error: {error}
              </p>
            </div>
          )}

          {[
            { key: "name", label: "Full name", type: "text", placeholder: "Rahul Singh" },
            { key: "email", label: "Email", type: "email", placeholder: "rahul@example.com" },
            { key: "password", label: "Password", type: "password", placeholder: "•••••••• (min 8 chars)" },
            { key: "phone", label: "Phone (optional)", type: "tel", placeholder: "+91 98765 43210" },
          ].map((field) => (
            <label key={field.key} className="block text-left">
              <span className="text-[10px] text-[#000000] font-bold uppercase tracking-wider block mb-1.5">{field.label}</span>
              <input
                type={field.type}
                required={field.key !== "phone"}
                minLength={field.key === "password" ? 8 : undefined}
                placeholder={field.placeholder}
                className="w-full bg-[#FFFFFF] border border-[#000000]/15 rounded-xl px-4 py-3 text-sm text-[#000000] placeholder:text-[#000000]/40 focus:border-[#0056D6] focus:ring-1 focus:ring-[#0056D6] transition-all outline-none min-h-[48px]"
                value={form[field.key as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
              />
            </label>
          ))}

          <label className="block text-left">
            <span className="text-[10px] text-[#000000] font-bold uppercase tracking-wider block mb-1.5">I am</span>
            <select
              className="w-full bg-[#FFFFFF] border border-[#000000]/15 rounded-xl px-4 py-3 text-sm text-[#000000] focus:border-[#0056D6] focus:ring-1 focus:ring-[#0056D6] transition-all outline-none min-h-[48px]"
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value as "seeker" | "owner" })
              }
            >
              <option value="seeker">Looking for a room</option>
              <option value="owner">PG / room owner</option>
            </select>
          </label>

          <button
            type="submit"
            className="w-full bg-[#0056D6] hover:bg-[#0056D6]/90 text-[#FFFFFF] font-bold py-3.5 px-6 rounded-xl hover:scale-[1.01] active:scale-[0.99] transition-all text-xs tracking-wider uppercase min-h-[48px] shadow-sm flex items-center justify-center mt-2"
          >
            Get started
          </button>
        </motion.form>

        <motion.p variants={fadeUp} custom={4} className="mt-6 text-center text-[#000000]/60 text-xs font-semibold">
          Have an account?{" "}
          <Link href="/login" className="text-[#0056D6] font-bold hover:underline">
            Sign in
          </Link>
        </motion.p>
      </motion.div>
    </div>
  );
}


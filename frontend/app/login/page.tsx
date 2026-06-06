"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useToast } from "@/components/ui/Toast";
import { fadeUp } from "@/lib/motion";

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const loadId = toast.loading("Verifying credentials...");
    try {
      const loggedUser = await login(email, password);
      toast.success(`Welcome back, ${loggedUser.name}!`);
      toast.dismiss(loadId);
      
      if (loggedUser.role === "owner") {
        router.push("/owner");
      } else {
        router.push("/tenant");
      }
    } catch (err) {
      toast.dismiss(loadId);
      const errMsg = err instanceof Error ? err.message : "Login failed";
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
          Welcome back
        </motion.p>
        <motion.h1 variants={fadeUp} custom={1} className="font-display text-display-md text-[#000000] mb-8 font-bold text-center">
          Sign in
        </motion.h1>
        
        <motion.form
          variants={fadeUp}
          custom={2}
          onSubmit={submit}
          className="bg-[#FFFFFF] border border-[#000000]/10 rounded-[2rem] p-8 sm:p-10 shadow-[0_12px_40px_rgba(0,0,0,0.06)] space-y-6"
        >
          {error && (
            <div className="p-4 bg-[#FFFFFF] border-2 border-[#0056D6] rounded-xl">
              <p className="text-[#000000] text-xs font-bold" role="alert">
                Error: {error}
              </p>
            </div>
          )}

          <label className="block text-left">
            <span className="text-[10px] text-[#000000] font-bold uppercase tracking-wider block mb-2">Email Address</span>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
              className="w-full bg-[#FFFFFF] border border-[#000000]/15 rounded-xl px-4 py-3 text-sm text-[#000000] placeholder:text-[#000000]/40 focus:border-[#0056D6] focus:ring-1 focus:ring-[#0056D6] transition-all outline-none min-h-[48px]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="block text-left">
            <span className="text-[10px] text-[#000000] font-bold uppercase tracking-wider block mb-2">Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full bg-[#FFFFFF] border border-[#000000]/15 rounded-xl px-4 py-3 text-sm text-[#000000] placeholder:text-[#000000]/40 focus:border-[#0056D6] focus:ring-1 focus:ring-[#0056D6] transition-all outline-none min-h-[48px]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button
            type="submit"
            className="w-full bg-[#0056D6] hover:bg-[#0056D6]/90 text-[#FFFFFF] font-bold py-3.5 px-6 rounded-xl hover:scale-[1.01] active:scale-[0.99] transition-all text-xs tracking-wider uppercase min-h-[48px] shadow-sm flex items-center justify-center"
          >
            Continue
          </button>
        </motion.form>

        <motion.p variants={fadeUp} custom={3} className="mt-6 text-center text-[#000000]/60 text-xs font-semibold">
          New here?{" "}
          <Link href="/register" className="text-[#0056D6] font-bold hover:underline">
            Create account
          </Link>
        </motion.p>

        <div className="mt-8 flex justify-center">
          <Link
            href="/"
            className="text-xs font-bold uppercase tracking-wider text-[#000000] hover:text-[#0056D6] transition-colors border border-[#000000]/10 rounded-full px-5 py-2.5 bg-white shadow-sm flex items-center gap-1.5 hover:scale-105"
          >
            ← Back Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}


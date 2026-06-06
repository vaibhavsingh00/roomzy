"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { MagneticButton } from "@/components/ui/MagneticButton";

const nav = [
  { href: "/listings?category=pg", label: "Search PG" },
  { href: "/listings?category=room", label: "Search Rooms" },
  { href: "/listings?category=flat", label: "Search Flats" },
  { href: "/assistant", label: "Roomzy AI" },
  { href: "/roommate", label: "Find Roommate" },
  { href: "/reels", label: "Reels" },
  { href: "/#cities", label: "Cities" },
  { href: "/#pricing", label: "Pricing" },
];


export function SiteHeader() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const isReels = pathname === "/reels";
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (isReels) return null;

  const transparent = isHome && !scrolled;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        transparent
          ? "bg-transparent"
          : "bg-white/90 backdrop-blur-xl border-b border-slate-200/60 shadow-sm"
      }`}
    >
      <div className="editorial-container h-[80px] flex items-center justify-between">
        <Link
          href="/"
          className={`font-display font-bold text-2xl tracking-wide uppercase transition-colors ${
            transparent ? "text-white" : "text-slate-900"
          }`}
          aria-label="ROOMZY home"
        >
          ROOM<span className="text-[#0056D6]">ZY</span>
        </Link>

        <nav className="hidden xl:flex items-center gap-1.5" aria-label="Main">
          {nav.map((item, i) => (
            <div
              key={item.href}
              className="relative py-1.5 px-3 cursor-pointer select-none"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {hoveredIndex === i && (
                <motion.span
                  layoutId="navHoverIndicator"
                  className={`absolute inset-0 rounded-full z-0 ${
                    transparent ? "bg-white/10" : "bg-[#0056D6]/5"
                  }`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Link
                href={item.href}
                className={`relative z-10 text-xs font-bold tracking-wide uppercase transition-colors block ${
                  pathname === item.href
                    ? "text-[#0056D6]"
                    : transparent
                    ? "text-white/80 hover:text-white"
                    : "text-slate-600 hover:text-[#0056D6]"
                }`}
              >
                {item.label}
              </Link>
            </div>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-5">
          <Link
            href="/owner"
            className={`text-xs font-bold uppercase tracking-wider transition-colors ${
              transparent ? "text-white/85 hover:text-white" : "text-slate-700 hover:text-[#0056D6]"
            }`}
          >
            List Property
          </Link>
          
          {user ? (
            <div className="flex items-center gap-4">
              <Link
                href={user.role === "owner" ? "/owner" : "/tenant"}
                className={`text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full transition-all duration-300 shadow-sm flex items-center justify-center hover:scale-[1.03] active:scale-[0.97] ${
                  transparent
                    ? "border border-white/30 bg-white/10 text-white hover:bg-white/20"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Dashboard
              </Link>
              <button
                onClick={logout}
                className={`text-xs font-bold uppercase tracking-wider transition-colors ${
                  transparent ? "text-white/85 hover:text-white" : "text-slate-700 hover:text-[#0056D6]"
                }`}
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className={`text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-[9999px] transition-all duration-300 shadow-sm flex items-center justify-center hover:scale-[1.03] active:scale-[0.97] ${
                  transparent
                    ? "border border-white/30 bg-white/10 text-white hover:bg-white/20"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={`text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-[9999px] transition-all duration-300 shadow-sm flex items-center justify-center hover:scale-[1.03] active:scale-[0.97] ${
                  transparent
                    ? "bg-white text-[#0056D6] hover:bg-white/90"
                    : "bg-[#0056D6] text-white hover:bg-[#1D4ED8]"
                }`}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className={`md:hidden p-2 transition-colors ${transparent ? "text-white" : "text-ink"}`}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="sr-only">Menu</span>
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 8h16M4 16h16" />
            )}
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-panel border-t border-white/[0.06]"
          >
            <nav className="editorial-container py-6 flex flex-col gap-4">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-lg font-display"
                >
                  {item.label}
                </Link>
              ))}
              {!user && (
                <MagneticButton href="/register" variant="primary">
                  Get started
                </MagneticButton>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

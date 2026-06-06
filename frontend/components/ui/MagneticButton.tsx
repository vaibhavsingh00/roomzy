"use client";

import { useRef, useState, ReactNode } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

interface Props {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "outline";
  className?: string;
  type?: "button" | "submit";
}

export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  className = "",
  type = "button",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const variants = {
    primary:
      "bg-gold text-ink font-medium shadow-glow hover:shadow-luxe",
    ghost: "bg-white/[0.06] text-snow border border-white/[0.08] hover:bg-white/[0.1]",
    outline:
      "bg-transparent text-gold border border-gold/40 hover:border-gold hover:bg-gold/5",
  };

  const handleMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPos({
      x: (e.clientX - rect.left - rect.width / 2) * 0.15,
      y: (e.clientY - rect.top - rect.height / 2) * 0.15,
    });
  };

  const handleLeave = () => setPos({ x: 0, y: 0 });

  const inner = (
    <motion.span
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 350, damping: 22 }}
      className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm tracking-wide transition-colors duration-300 ${variants[variant]} ${className}`}
    >
      {children}
    </motion.span>
  );

  const wrapper = (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="inline-block"
    >
      {href ? (
        <Link href={href} className="block focus:outline-none">
          {inner}
        </Link>
      ) : (
        <button type={type} onClick={onClick} className="block focus:outline-none">
          {inner}
        </button>
      )}
    </div>
  );

  return wrapper;
}

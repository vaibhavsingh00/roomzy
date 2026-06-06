"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { api } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function RelocationChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "I'm your relocation assistant. Tell me your move — e.g. \"I'm moving from Kanpur to Noida for an internship\" — and I'll recommend areas, rent, metro, and PGs.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content: userMsg }]);
    setLoading(true);
    try {
      const res = await api<{ reply: string }>("/remote/assistant", {
        method: "POST",
        body: JSON.stringify({ message: userMsg }),
      });
      setMessages((m) => [...m, { role: "assistant", content: res.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[min(70vh,560px)] glass-panel rounded-2xl overflow-hidden">
      <div className="flex-1 overflow-y-auto p-5 space-y-4" role="log" aria-live="polite">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
              m.role === "user"
                ? "ml-auto bg-gold/20 text-snow border border-gold/20"
                : "bg-ink-elevated text-snow/90 border border-white/[0.06]"
            }`}
          >
            {m.content.replace(/\*\*/g, "")}
          </motion.div>
        ))}
        {loading && (
          <p className="text-mist text-sm animate-pulse">Thinking…</p>
        )}
        <div ref={endRef} />
      </div>
      <div className="p-4 border-t border-white/[0.06] flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Describe your relocation…"
          className="flex-1 bg-ink border border-white/[0.08] rounded-xl px-4 py-3 text-snow min-h-[48px]"
          aria-label="Message to relocation assistant"
        />
        <button
          onClick={send}
          disabled={loading}
          className="bg-gold text-ink px-5 rounded-xl font-medium min-h-[48px] min-w-[48px]"
        >
          →
        </button>
      </div>
    </div>
  );
}

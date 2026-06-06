"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

type ToastType = "success" | "error" | "loading";

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  loading: (message: string) => string;
  success: (message: string) => void;
  error: (message: string) => void;
  dismiss: (id?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id?: string) => {
    setToasts((prev) => {
      if (!id) return prev.slice(1);
      return prev.filter((t) => t.id !== id);
    });
  }, []);

  const showToast = useCallback((type: ToastType, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);

    if (type !== "loading") {
      setTimeout(() => {
        dismiss(id);
      }, 4000);
    }
    return id;
  }, [dismiss]);

  const loading = useCallback((message: string) => showToast("loading", message), [showToast]);
  const success = useCallback((message: string) => {
    // Dismiss loading toasts first if any
    setToasts((prev) => prev.filter((t) => t.type !== "loading"));
    showToast("success", message);
  }, [showToast]);

  const error = useCallback((message: string) => {
    // Dismiss loading toasts first if any
    setToasts((prev) => prev.filter((t) => t.type !== "loading"));
    showToast("error", message);
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ loading, success, error, dismiss }}>
      {children}
      <div className="fixed top-24 right-6 z-[9999] flex flex-col gap-3 pointer-events-none max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              className="pointer-events-auto"
            >
              <div
                className={`flex items-center gap-3.5 p-4 rounded-2xl border shadow-lg backdrop-blur-xl transition-all duration-300 ${
                  toast.type === "success"
                    ? "bg-emerald-950/85 border-emerald-500/30 text-emerald-100"
                    : toast.type === "error"
                      ? "bg-red-950/85 border-red-500/30 text-red-100"
                      : "bg-slate-900/90 border-slate-700/50 text-slate-100"
                }`}
              >
                {toast.type === "loading" && (
                  <svg
                    className="animate-spin h-5 w-5 text-blue-400 shrink-0"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                )}
                {toast.type === "success" && (
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-xs shrink-0">
                    ✓
                  </span>
                )}
                {toast.type === "error" && (
                  <span className="w-5 h-5 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 font-bold text-xs shrink-0">
                    ✕
                  </span>
                )}
                <p className="text-xs font-semibold leading-relaxed tracking-wide">{toast.message}</p>
                <button
                  onClick={() => dismiss(toast.id)}
                  className="ml-auto text-current opacity-40 hover:opacity-100 transition-opacity text-xs"
                >
                  ✕
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

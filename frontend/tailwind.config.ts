import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#FFFFFF",
          soft: "#F8FAFC",
          elevated: "#FFFFFF",
          deep: "#0F172A",
        },
        gold: {
          DEFAULT: "#0056D6",
          dim: "#1D4ED8",
          glow: "rgba(0, 86, 214, 0.15)",
        },
        snow: "#0F172A",
        mist: "#64748B",
        roomzy: {
          beige: "#FFFFFF",
          "beige-dark": "#F8FAFC",
          blue: "#003A8C",
          "blue-light": "#0056D6",
          "blue-dark": "#0B4ABF",
          slate: "#0F172A",
          muted: "#64748B",
          gold: "#0056D6",
        }
      },
      fontFamily: {
        display: ["var(--font-clash)", "system-ui", "sans-serif"],
        body: ["var(--font-satoshi)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["5.5rem", { lineHeight: "0.95", letterSpacing: "-0.035em" }],
        "display-lg": ["4rem", { lineHeight: "1", letterSpacing: "-0.025em" }],
        "display-md": ["2.75rem", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
      },
      spacing: {
        section: "9rem",
        "section-sm": "6rem",
      },
      boxShadow: {
        luxe: "0 20px 50px -12px rgba(15, 23, 42, 0.05), 0 0 1px 1px rgba(15, 23, 42, 0.05)",
        card: "0 8px 30px rgba(0, 0, 0, 0.04), 0 0 1px 1px rgba(15, 23, 42, 0.03)",
        glow: "0 0 35px rgba(0, 86, 214, 0.15)",
        blueLuxe: "0 30px 100px -15px rgba(0, 86, 214, 0.25)",
      },
      backgroundImage: {
        "hero-mesh":
          "radial-gradient(ellipse 80% 60% at 50% -20%, rgba(0, 86, 214, 0.12), transparent), radial-gradient(ellipse 60% 40% at 100% 50%, rgba(0, 86, 214, 0.05), transparent)",
        "glass-edge":
          "linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.4) 100%)",
      },
      animation: {
        "fade-up": "fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        shimmer: "shimmer 2.5s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.8" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

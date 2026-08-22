import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0A0908", // near-black base
        panel: "#15130F", // raised surface (contact-sheet panel)
        line: "#2A2620", // hairline borders on dark
        paper: "#F5F1E8", // warm off-white text
        stone: "#8F8878", // muted secondary text
        brass: "#C9A876", // signature accent — aperture ring / gold leaf
        brassDim: "#8A7350",
        rust: "#9C5A3C", // deep secondary accent, used sparingly
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(201, 168, 118, 0.15)",
      },
      backgroundImage: {
        grain: "url('/grain.png')",
      },
      keyframes: {
        "iris-open": {
          "0%": { clipPath: "circle(0% at 50% 50%)" },
          "100%": { clipPath: "circle(75% at 50% 50%)" },
        },
        drift: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
      },
      animation: {
        "iris-open": "iris-open 1.1s cubic-bezier(0.16,1,0.3,1) forwards",
        drift: "drift 7s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

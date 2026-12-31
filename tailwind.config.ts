import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#070B14",
          elevated: "#0B1120",
          surface: "#0F172A",
          subtle: "#131D33",
          hover: "#17223B",
        },
        line: {
          DEFAULT: "rgba(148, 163, 184, 0.14)",
          strong: "rgba(148, 163, 184, 0.24)",
          focus: "#38BDF8",
        },
        accent: {
          DEFAULT: "#38BDF8",
          hover: "#7DD3FC",
          deep: "#2563EB",
          soft: "rgba(56, 189, 248, 0.12)",
        },
        confirmed: {
          DEFAULT: "#10B981",
          text: "#34D399",
          soft: "rgba(16, 185, 129, 0.10)",
          border: "rgba(16, 185, 129, 0.28)",
        },
        unclear: {
          DEFAULT: "#F59E0B",
          text: "#FBBF24",
          soft: "rgba(245, 158, 11, 0.10)",
          border: "rgba(245, 158, 11, 0.28)",
        },
        missing: {
          DEFAULT: "#F43F5E",
          text: "#FB7185",
          soft: "rgba(244, 63, 94, 0.10)",
          border: "rgba(244, 63, 94, 0.28)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.65)",
        glow: "0 0 0 1px rgba(56,189,248,0.22), 0 10px 40px -12px rgba(56,189,248,0.28)",
      },
    },
  },
  plugins: [],
};

export default config;

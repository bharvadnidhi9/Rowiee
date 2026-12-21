import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        charcoal: "var(--charcoal)",
        sage: "var(--sage)",
        linen: "var(--linen)",
        mist: "var(--mist)",
        ghost: "var(--ghost)",
        raised: "var(--raised)",
        overlay: "var(--overlay)",
        bg: "var(--bg)",
        surface: "var(--bg-elevated)",
        panel: "var(--bg-panel)",
        text: "var(--text)",
        muted: "var(--text-muted)",
        border: "var(--border)",
        success: "var(--success)",
        warning: "var(--warning)",
        error: "var(--error)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        text: ["var(--font-text)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        surface: "var(--shadow)",
        soft: "var(--shadow-soft)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
} satisfies Config;


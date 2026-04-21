import type { Config } from "tailwindcss";
import daisyui from "daisyui";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        primary: "#0d9488",
        secondary: "#f8fafc",
        accent: "#16a34a",
      },
      fontFamily: {
        sans: ["var(--font-anek-bangla)", "Noto Sans Bengali", "Nirmala UI", "system-ui", "sans-serif"],
        bangla: ["var(--font-anek-bangla)", "Noto Sans Bengali", "Nirmala UI", "sans-serif"],
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        shastho: {
          primary: "#0d9488",
          secondary: "#f8fafc",
          accent: "#16a34a",
          neutral: "#1e293b",
          "base-100": "#ffffff",
          "base-200": "#f8fafc",
          "base-300": "#e2e8f0",
          "base-content": "#1e293b",
          info: "#0ea5e9",
          success: "#16a34a",
          warning: "#f59e0b",
          error: "#dc2626",
        },
      },
    ],
  },
};

export default config;

import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#131921", light: "#232f3e", lighter: "#37475a" },
        accent: { DEFAULT: "#FF9900", dark: "#e68a00", light: "#FFB84D", soft: "#FFF4E0" },
        deal: "#CC0C39",
        success: "#067D62",
        link: "#007185",
        page: "#EAEDED",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        "slide-in": { from: { transform: "translateX(-100%)" }, to: { transform: "translateX(0)" } },
        "toast-in": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
      animation: {
        shimmer: "shimmer 1.4s infinite",
        "slide-in": "slide-in .25s ease-out",
        "toast-in": "toast-in .2s ease-out",
      },
    },
  },
  plugins: [],
} satisfies Config;

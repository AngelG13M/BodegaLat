import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#E8F4FF",
          100: "#D3EAFF",
          200: "#A9D5FF",
          300: "#7DBFFF",
          400: "#5CAEFF",
          500: "#3B9EFF",
          600: "#1F86EE",
          700: "#176BC4",
          800: "#14579C",
          900: "#10457A",
        },
      },
      boxShadow: {
        soft: "0 2px 10px rgba(16, 69, 122, 0.06), 0 1px 3px rgba(16, 69, 122, 0.05)",
        lift: "0 10px 30px rgba(16, 69, 122, 0.14)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-10px)" },
          "40%, 80%": { transform: "translateX(10px)" },
        },
        "slide-up": {
          from: { transform: "translateY(24px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
      },
      animation: {
        shake: "shake 0.4s ease-in-out",
        "slide-up": "slide-up 0.22s ease-out",
        "fade-in": "fade-in 0.18s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;

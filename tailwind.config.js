/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        unsw: {
          red: "#ef3328",
          deep: "#090807",
          ember: "#2b100d",
          paper: "#f7f4ef",
        },
      },
      boxShadow: {
        evidence: "0 0 0 1px rgba(239, 51, 40, 0.32), 0 24px 70px rgba(0, 0, 0, 0.45)",
        redglow: "0 0 26px rgba(239, 51, 40, 0.28)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

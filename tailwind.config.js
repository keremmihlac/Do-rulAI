/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 20px 70px rgba(56, 189, 248, 0.18)",
        panel: "0 18px 55px rgba(15, 23, 42, 0.12)",
      },
    },
  },
  plugins: [],
};

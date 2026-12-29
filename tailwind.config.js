/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui"] },
      colors: {
        redline: { red: "#E32636", ink: "#090909", card: "#151515", muted: "#8A8A8A" },
      },
      boxShadow: {
        glow: "0 0 32px rgba(227, 38, 54, .16)",
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary:  "#0FFF8F",
        dark:     "#0A0A0F",
        surface:  "#12121A",
        surface2: "#1C1C28",
        muted:    "#3A3A52",
        accent:   "#7B61FF",
      },
      fontFamily: {
        display: ["Syne", "sans-serif"],
        body:    ["DM Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
}

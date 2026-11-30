/** @type {import('tailwindcss').Config} */
import forms from "@tailwindcss/forms";

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Kufi's palette: berry-wine for the brand, petal pink for warmth,
        // ice blue for the cold chain, a little gold for the specials.
        shell: "#FFF7F5", // page background
        petal: { DEFAULT: "#F7D9DC", soft: "#FBEBEC", deep: "#EFC0C6" },
        berry: { DEFAULT: "#8E1B43", dark: "#6A1232", light: "#B13A63" },
        ink: { DEFAULT: "#2A0E19", soft: "#6B4B57", faint: "#9C808A" },
        ice: { DEFAULT: "#DCEEF0", ink: "#2D5B63" },
        gold: { DEFAULT: "#B8873B", soft: "#F3E6CC" },
        line: "#EEDCDC",
      },
      fontFamily: {
        display: ['"Gloock"', "Georgia", "serif"],
        sans: ['"Figtree"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        lift: "0 18px 40px -18px rgba(106, 18, 50, 0.35)",
        soft: "0 8px 24px -12px rgba(106, 18, 50, 0.18)",
      },
      borderRadius: {
        arch: "999px 999px 28px 28px",
      },
      keyframes: {
        fanIn: {
          "0%": { opacity: "0", transform: "translateY(40px) rotate(0deg) scale(.92)" },
          "100%": { opacity: "1" },
        },
        drawerIn: { "0%": { transform: "translateX(100%)" }, "100%": { transform: "translateX(0)" } },
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        popIn: {
          "0%": { opacity: "0", transform: "translateY(12px) scale(.96)" },
          "100%": { opacity: "1", transform: "none" },
        },
        bump: { "0%,100%": { transform: "scale(1)" }, "40%": { transform: "scale(1.35)" } },
      },
      animation: {
        drawer: "drawerIn .38s cubic-bezier(.2,.8,.2,1)",
        fade: "fadeIn .25s ease-out",
        pop: "popIn .3s cubic-bezier(.2,.8,.2,1)",
        bump: "bump .45s ease-out",
      },
    },
  },
  plugins: [forms],
};

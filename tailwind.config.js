/** @type {import('tailwindcss').Config} */
import forms from "@tailwindcss/forms";

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Kufi's brand: navy leads; gold for highlights, red for calls to attention,
        // bright blue for links and accents, black for the slim bars.
        shell: "#F5F8FD", // page background
        navy: { DEFAULT: "#13306B", dark: "#0B1F4A", light: "#1E63D6" },
        mist: { DEFAULT: "#DCE7F8", soft: "#EDF3FC", deep: "#B9CDEE" }, // pale blue tints
        sky: { DEFAULT: "#8DB8FF" }, // light blue for text on dark photos
        ink: { DEFAULT: "#0E1726", soft: "#4A5670", faint: "#8590A6" },
        ice: { DEFAULT: "#E3EEFB", ink: "#1D4E89" },
        gold: { DEFAULT: "#E3A81B", bright: "#F5C431", soft: "#FFF3CF" },
        red: { DEFAULT: "#D62D2D", dark: "#B21F22" },
        line: "#DDE5F1",
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Outfit"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        lift: "0 18px 40px -18px rgba(11, 31, 74, 0.4)",
        soft: "0 8px 24px -12px rgba(11, 31, 74, 0.22)",
        tile: "0 6px 20px -10px rgba(11, 31, 74, 0.25)",
      },
      borderRadius: {
        arch: "28px",
      },
      keyframes: {
        drawerIn: { "0%": { transform: "translateX(100%)" }, "100%": { transform: "translateX(0)" } },
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        popIn: {
          "0%": { opacity: "0", transform: "translateY(12px) scale(.96)" },
          "100%": { opacity: "1", transform: "none" },
        },
        bump: { "0%,100%": { transform: "scale(1)" }, "40%": { transform: "scale(1.35)" } },
        rise: { "0%": { opacity: "0", transform: "translateY(18px)" }, "100%": { opacity: "1", transform: "none" } },
      },
      animation: {
        drawer: "drawerIn .38s cubic-bezier(.2,.8,.2,1)",
        fade: "fadeIn .25s ease-out",
        pop: "popIn .3s cubic-bezier(.2,.8,.2,1)",
        bump: "bump .45s ease-out",
        rise: "rise .7s cubic-bezier(.2,.8,.2,1) both",
      },
    },
  },
  plugins: [forms],
};

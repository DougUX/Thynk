// tailwind.config.js
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        black: "#000000",
        white: "#FFFFFF",
        thynkGreen: "#03FFD1",
        // Signal red: used sparingly for punctuation and markers, never for
        // interaction (hover, focus, CTAs stay thynkGreen).
        thynkRed: "#FF2D2D",
        charcoal: "#212121",
        offWhite: "#F5F5F5"
      },
      fontFamily: {
        sans: ["Futura", "Jost", "Century Gothic", "system-ui", "sans-serif"],
        futura: ["Futura", "Jost", "Century Gothic", "system-ui", "sans-serif"],
        // Handwriting: the cursor labels and the contact form guide.
        hand: ["\"Indie Flower\"", "cursive"]
      },
      // Tailwind 3.3 only ships opacity steps of 10 (plus 5/25/75/95).
      // These fill the in-between steps the codebase already uses
      // (/8, /15, /35 …) — without them those classes output no CSS at all.
      opacity: {
        8: '0.08', 15: '0.15', 35: '0.35', 45: '0.45',
        55: '0.55', 65: '0.65', 85: '0.85',
      },
      transitionDuration: { 250: '250ms', 400: '400ms' },
      keyframes: {
        marquee: {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-slow': {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 30s linear infinite',
        'marquee-slow': 'marquee-slow 60s linear infinite',
      },
    }
  },
  plugins: [require("@tailwindcss/typography")]
};

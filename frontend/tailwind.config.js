/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff8ff",
          100: "#dbeefe",
          200: "#bfe0fe",
          300: "#93cbfd",
          400: "#60aefa",
          500: "#3b8df6",
          600: "#2570eb",
          700: "#1d59d8",
          800: "#1e49af",
          900: "#1e408a",
        },
        mint: {
          500: "#10b981",
          600: "#059669",
        },
        ink: {
          900: "#0b1220",
          800: "#111a2c",
          700: "#1a2440",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,.06), 0 1px 3px rgba(16,24,40,.1)",
        soft: "0 10px 30px -12px rgba(37,112,235,.25)",
      },
      keyframes: {
        gradient: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        gradient: "gradient 5s ease infinite",
      },
    },
  },
  plugins: [],
};

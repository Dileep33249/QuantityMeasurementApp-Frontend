/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "sans-serif"],
        display: ["Outfit", "sans-serif"]
      },
      colors: {
        ink: "#1f2933",
        muted: "#5d6878",
        brand: {
          DEFAULT: "#0c7a6b",
          deep: "#075449"
        },
        accent: {
          DEFAULT: "#ee964b",
          soft: "#fff1e0"
        }
      },
      boxShadow: {
        glass: "0 28px 80px rgba(24, 34, 44, 0.14)"
      },
      backgroundImage: {
        shell:
          "linear-gradient(125deg, rgba(12, 122, 107, 0.1), transparent 24%), radial-gradient(circle at top left, rgba(238, 150, 75, 0.22), transparent 34%), radial-gradient(circle at bottom right, rgba(12, 122, 107, 0.18), transparent 32%), linear-gradient(135deg, #f7f1e7 0%, #f4f8f0 50%, #f8f6f1 100%)"
      }
    }
  },
  plugins: []
};

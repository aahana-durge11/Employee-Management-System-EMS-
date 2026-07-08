/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#dae6ff",
          500: "#3b6ef6",
          600: "#2952d4",
          700: "#1f3fa8",
        },
      },
    },
  },
  corePlugins: {
    preflight: false,
  },
  plugins: [],
};

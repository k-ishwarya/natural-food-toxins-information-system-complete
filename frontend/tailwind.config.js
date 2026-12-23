/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        leaf: {
          50: "#f2fbf5",
          100: "#ddf5e4",
          500: "#269b5d",
          600: "#1d7f4b",
          700: "#16633b"
        }
      }
    }
  },
  plugins: []
}

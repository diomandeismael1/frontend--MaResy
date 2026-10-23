/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#123C32",
        secondary: "#28665A",
        accent: "#E5C78B",
        background: "#F8F6F0",
        surface: "#FFFFFF",
        'text-main': "#252B28",
        'border-soft': "#E7E8E3",
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#bb2233',
          light: '#e63946',
          dark: '#8b1a26',
        },
        secondary: {
          DEFAULT: '#2A9D8F',
          light: '#4ECDC4',
          dark: '#1F7A70',
        },
      },
    },
  },
  plugins: [],
}

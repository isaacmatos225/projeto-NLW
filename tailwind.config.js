/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.tsx",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif']//isso é uma array que foi formada para caso nao seja possivel font Inter use a sans-serif  
      },
    },
  },
  plugins: [],
}


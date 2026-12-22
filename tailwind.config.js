/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.tsx",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-sarif']//isso é uma array que foi formada para caso nao seja possivel font Inter use a sarif  
      },
    },
  },
  plugins: [],
}


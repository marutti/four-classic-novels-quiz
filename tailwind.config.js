/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FAF7F2',
        'light-cream': '#F5F0E8',
        'vermilion': '#C84B31',
        'deep-cyan': '#2D6A6A',
        'ink': '#2C2C2C',
        'correct-green': '#4CAF50',
        'wrong-red': '#E57373',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

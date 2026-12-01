/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: { sans: ['DM Sans', 'Segoe UI', 'sans-serif'] },
      colors: {
        slate: { 50: '#f7f8f3', 100: '#edf0e9', 200: '#dce2d9', 300: '#c1cbc0', 400: '#67776d', 500: '#54665a', 600: '#44564a', 700: '#344539', 800: '#233529', 900: '#172b20', 950: '#0b1910' },
        indigo: {
          50: '#ebf6ee',
          100: '#d4ecda',
          200: '#b2dac0',
          300: '#8cc5a1',
          400: '#5ca776',
          500: '#378251',
          600: '#256640',
          700: '#1a5335',
          800: '#15432d',
          900: '#123b29',
          950: '#0a2519',
        },
      },
    },
  },
  plugins: [],
}

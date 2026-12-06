/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './public/index.html',
    './public/app.compiled.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        brand: ['"Rich Taste"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        brand: {
          primary: '#ffee00',
          yellow: '#ffee00',
          darkYellow: '#e6d700',
          dark: '#0C0E12',
          surface: '#151822',
          surfaceHover: '#1F2432',
          border: '#2A303C',
        }
      }
    }
  },
  plugins: [],
};

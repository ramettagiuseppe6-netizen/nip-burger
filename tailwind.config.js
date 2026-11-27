/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#E53E3E',
          darkRed: '#9B1C1C',
          yellow: '#F59E0B',
          darkYellow: '#D97706',
          dark: '#0C0E12',
          surface: '#151822',
          surfaceHover: '#1F2432',
        }
      }
    },
  },
  plugins: [],
};

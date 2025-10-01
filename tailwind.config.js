/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        shale: {
          50: '#f6f7f6',
          100: '#e3e7e3',
          200: '#c7cfc8',
          300: '#a3b0a5',
          400: '#7a8a7d',
          500: '#5d6f60',
          600: '#52796f',
          700: '#435c57',
          800: '#384a47',
          900: '#2f3d3a',
          950: '#1a221f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm orange accent (Dashboard V14 look) — matches the login hero card.
        brand: {
          50: '#fff4ed',
          100: '#ffe6d5',
          200: '#fecaaa',
          300: '#fdac7d',
          400: '#fb8a4c',
          500: '#f4612f',
          600: '#e8461e',
          700: '#c13615',
          800: '#9a2d16',
          900: '#7c2815',
          950: '#431109'
        },
        canvas: '#e9e9ec',
        panel: '#f5f5f7',
        field: '#f4f4f6'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}

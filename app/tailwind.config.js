/** @type {import('tailwindcss').Config} */
// "Ink & Ledger": warm paper, ink-black type, cobalt ink for actions and a
// vermilion stamp for what needs attention. `slate` is retuned to warm ink
// greys so every page that uses it picks up the paper look without edits.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef1ff',
          100: '#dfe4ff',
          200: '#c3cbff',
          300: '#9aa6ff',
          400: '#6c78fb',
          500: '#4a52f0',
          600: '#3137dc',
          700: '#272bb6',
          800: '#232892',
          900: '#212574',
          950: '#141545'
        },
        slate: {
          50: '#fbf9f4',
          100: '#f2eee4',
          200: '#e4ddcd',
          300: '#cbc2ad',
          400: '#9c947f',
          500: '#756e5e',
          600: '#5a5447',
          700: '#403c33',
          800: '#2b2821',
          900: '#191812',
          950: '#0e0d09'
        },
        stamp: { DEFAULT: '#d9412b', soft: '#fbe4dd' },
        canvas: '#ece7db',
        panel: '#f6f2e9',
        field: '#f1ece1',
        sheet: '#fffdf8',
        ink: '#191812'
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace']
      }
    }
  },
  plugins: []
}

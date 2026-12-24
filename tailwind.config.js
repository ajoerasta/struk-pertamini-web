/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#2DD4BF',
        primaryDark: '#14B8A6',
        neon: '#5EEAD4',
        navy: '#0A1F44',
        orange: '#F26A1B',
        green: '#16a34a',
        darkbg: '#050507',
      },
      fontFamily: {
        struk: ['"CorpoMono"', '"Share Tech Mono"', 'monospace'],
        hand: ['"Patrick Hand"', 'cursive'],
      }
    }
  },
  plugins: []
}

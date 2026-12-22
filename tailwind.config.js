/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#5B3E96',
        primaryDark: '#4c1d95',
        neon: '#a855f7',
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

/** @type {import('tailwindcss').Config} */
// Paleta 60-30-10: creme (60% — fundos), bege (30% — superfícies/bordas),
// bordô (10% — CTAs e destaques) + toques dourados pontuais.
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: '#FAF6F0', 50: '#FDFBF7', 100: '#F7F1E8' },
        beige: { 100: '#F1E8DA', 200: '#E8DCCB', 300: '#D9C7AE', 400: '#C4AB8A' },
        wine: {
          50: '#F8EEF0',
          100: '#EFD6DB',
          500: '#8A2E42',
          600: '#7A2236',
          700: '#6B1E2E',
          800: '#561725',
          900: '#3E0F1A',
        },
        gold: { 200: '#E9D9B8', 300: '#D9BF8C', 400: '#C9A96E', 500: '#B8955A', 600: '#9C7A43' },
        ink: '#2B2024',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(43,32,36,0.04), 0 8px 24px -12px rgba(43,32,36,0.12)',
        lift: '0 2px 4px rgba(43,32,36,0.05), 0 18px 40px -18px rgba(107,30,46,0.35)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: { 'fade-up': 'fade-up 0.35s ease-out both' },
    },
  },
  plugins: [],
};

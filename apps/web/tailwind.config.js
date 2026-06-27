/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Deep ink-blue background, warm amber accent (stage lights in the dark)
        ink: {
          900: '#0a0e1a',
          800: '#0f1424',
          700: '#161d33',
          600: '#1e2742',
        },
        amber: {
          glow: '#f5a623',
          soft: '#ffc861',
        },
        mist: {
          100: '#e8ecf5',
          300: '#aab3c9',
          500: '#6b7490',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
    },
  },
  plugins: [],
};

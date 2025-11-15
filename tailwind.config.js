/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pastel: {
          lavender: '#E0BBE4',
          peach: '#FFE5D9',
          pink: '#FFD4E5',
          mint: '#C1E1C1',
          sky: '#B8E6FF',
          cream: '#FFF8E7',
          rose: '#FFB6C1',
          coral: '#FFB6E0',
          lemon: '#FFFACD',
          periwinkle: '#CCCCFF',
        },
      },
      borderRadius: {
        kawaii: '24px',
        pill: '9999px',
      },
      boxShadow: {
        'kawaii': '0 8px 32px rgba(224, 187, 228, 0.2)',
        'kawaii-glow': '0 0 24px rgba(255, 212, 229, 0.4)',
        'kawaii-float': '0 12px 48px rgba(184, 230, 255, 0.3)',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'sparkle': 'sparkle 1.5s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'bounce-slow': 'bounce 3s infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        sparkle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.6', transform: 'scale(1.1)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255, 212, 229, 0.4)' },
          '50%': { boxShadow: '0 0 40px rgba(255, 212, 229, 0.6)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};

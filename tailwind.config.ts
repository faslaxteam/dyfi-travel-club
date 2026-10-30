import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ocean: '#0077B6',
        deep: '#0A2540',
        teal: '#14B8A6',
        emerald: '#10B981',
        sunset: '#F97316',
        gold: '#FBBF24',
        mist: '#EAF4FA',
        whatsapp: '#25D366',
      },
      fontFamily: {
        sans: ['"Noto Sans Malayalam"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '1rem' },
      boxShadow: { card: '0 4px 14px rgba(10, 37, 64, 0.08)' },
    },
  },
  plugins: [],
};

export default config;
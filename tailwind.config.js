/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#15171C',
        surface: '#1D2027',
        border: '#2A2E37',
        text: '#EDEDE4',
        muted: '#9A9DA6',
        accentCool: '#5FA8D3',
        accentMid: '#E8A33D',
        accentHot: '#F2703C',
        success: '#6FCF97',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};

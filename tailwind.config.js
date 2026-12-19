/** @type {import('tailwindcss').Config} */
export default {
  content: ['./components/**/*.{vue,js,ts}', './layouts/**/*.vue', './pages/**/*.vue', './app.vue'],
  theme: {
    extend: {
      colors: {
        ink: '#18211f',
        paper: '#f5f3ee',
        muted: '#7b827d',
        line: '#e5e4dd',
        moss: '#526c5b',
        lime: '#d7f36b',
        clay: '#c97855',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Manrope', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 24px 80px rgba(24, 33, 31, .08)',
      },
      keyframes: {
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
      animation: { float: 'float 6s ease-in-out infinite', marquee: 'marquee 28s linear infinite' },
    },
  },
  plugins: [],
}

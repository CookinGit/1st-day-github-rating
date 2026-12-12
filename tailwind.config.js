/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'ui-rounded', 'system-ui', 'sans-serif'],
        display: ['"Baloo 2"', 'Nunito', 'ui-rounded', 'sans-serif'],
      },
      colors: {
        ink: '#2c3350',
        muted: '#6d7795',
        clay: '#eef1f8',
      },
      boxShadow: {
        clay: '12px 12px 28px rgba(163,177,198,0.55), -10px -10px 24px rgba(255,255,255,0.9)',
        'clay-sm': '7px 7px 16px rgba(163,177,198,0.5), -6px -6px 14px rgba(255,255,255,0.95)',
        'clay-in': 'inset 4px 4px 9px rgba(163,177,198,0.55), inset -4px -4px 9px rgba(255,255,255,0.95)',
      },
    },
  },
  plugins: [],
}

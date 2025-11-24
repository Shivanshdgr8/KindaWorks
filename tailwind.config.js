/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#dceefe',
          200: '#b8dbfd',
          300: '#8cc2fa',
          400: '#61a4f5',
          500: '#3f84ef',
          600: '#2b66e0',
          700: '#1f4fc1',
          800: '#1d439c',
          900: '#1c3a7d',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 15px 35px -25px rgba(15, 23, 42, 0.45)',
      },
    },
  },
  plugins: [],
};


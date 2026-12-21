/** @type {import('tailwindcss').Config} */

// White & Blue clinical theme palette (sky-to-white surfaces + deep navy accents)
const brandBlue = {
  50: '#f3f7ff',
  100: '#e5eeff',
  200: '#c7dcff',
  300: '#9cc0ff',
  400: '#6fa2ff',
  500: '#3b7bfa',
  600: '#2563eb',
  700: '#1d4ed8',
  800: '#16357a',
  900: '#0f2557',
  950: '#091738',
};

module.exports = {
  content: ["./app/**/*.{js,jsx}", "./src/**/*.{js,jsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: brandBlue,
        blue: brandBlue,
        sky: brandBlue,
        accent: {
          50: '#f5f9ff',
          100: '#e8f1ff',
        },
        slate: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        heading: ['Poppins', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}


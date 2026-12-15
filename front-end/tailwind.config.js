/** @type {import('tailwindcss').Config} */

// Sampled from the provided swatch: main #2f6bff, darker bar #2456e0
const brandBlue = {
  50: '#eef3ff',
  100: '#dce7ff',
  200: '#c0d4ff',
  300: '#94b4ff',
  400: '#6b92ff',
  500: '#2f6bff',
  600: '#2456e0',
  700: '#1c45b8',
  800: '#173892',
  900: '#142f78',
  950: '#0d1c4a',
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
          50: '#f5f5f5',
          100: '#e6f7ff',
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


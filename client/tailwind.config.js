/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      animation: {
        'float-blob': 'float-blob 20s ease-in-out infinite alternate',
      },
      keyframes: {
        'float-blob': {
          '0%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(50px, 50px) scale(1.1)' },
          '100%': { transform: 'translate(-50px, 100px) scale(0.9)' },
        },
      },
    },
  },
  plugins: [],
}


/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        ed: {
          bg: 'var(--ed-bg)',
          paper: 'var(--ed-paper)',
          soft: 'var(--ed-soft)',
          'accent-soft': 'var(--ed-accent-soft)',
          'danger-soft': 'var(--ed-danger-soft)',
          success: 'var(--ed-success)',
          'success-soft': 'var(--ed-success-soft)',
          warn: 'var(--ed-warn)',
          'warn-soft': 'var(--ed-warn-soft)',
          ink: 'var(--ed-ink)',
          muted: 'var(--ed-muted)',
          faint: 'var(--ed-faint)',
          line: 'var(--ed-line)',
          accent: 'var(--ed-accent)',
          'accent-ink': 'var(--ed-accent-ink)',
          danger: 'var(--ed-danger)',
        },
      },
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


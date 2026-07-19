/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'neon-blue': '#00d4ff',
        'neon-purple': '#e400ff',
        'neon-cyan': '#00f0ff',
        'gradient-blue': '#0099ff',
        'gradient-purple': '#9f00ff',
      },
      fontFamily: {
        'script': ['Segoe Print', 'Comic Sans MS', 'cursive'],
        'sans': ['Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'neon-blue': '0 0 20px rgba(0, 212, 255, 0.5)',
        'neon-purple': '0 0 20px rgba(228, 0, 255, 0.5)',
        'glow-cyan': '0 0 30px rgba(0, 240, 255, 0.6)',
      },
      animation: {
        'pulse-neon': 'pulse-neon 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'rotate-slow': 'rotate-slow 20s linear infinite',
      },
      keyframes: {
        'pulse-neon': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'rotate-slow': {
          'from': { transform: 'rotate(0deg)' },
          'to': { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  plugins: [],
}

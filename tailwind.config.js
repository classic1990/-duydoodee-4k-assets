/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./public/**/*.{html,js}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-bg': '#020617', // Slate 950
        'brand-card': 'rgba(15, 23, 42, 0.6)', // Slate 900 translucent
        'brand-cyan': '#22d3ee', // Cyan 400
        'brand-cyan-glow': 'rgba(34, 211, 238, 0.2)',
      },
      boxShadow: {
        'tactile': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
        'cyan-glow': '0 0 20px rgba(34, 211, 238, 0.15)',
      }
    },
  },
  plugins: [],
}

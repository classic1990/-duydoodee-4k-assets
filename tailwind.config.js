/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./public/**/*.{html,js}"],
  theme: {
    extend: {
      colors: {
        'brand-cyan': '#22d3ee',
        'brand-gold': '#22d3ee',
        'brand-bg': '#0a0b10',
        'brand-card': 'rgba(20, 22, 32, 0.4)',
        'brand-crimson': '#050811',
      },
      fontFamily: {
        'sans': ['Inter', 'Kanit', 'sans-serif'],
        'montserrat': ['Montserrat', 'sans-serif'],
        'kanit': ['Kanit', 'sans-serif'],
      },
      backgroundImage: {
        'azure-gradient': 'linear-gradient(135deg, #22d3ee 0%, #B8860B 100%)',
        'glass-gradient': 'linear-gradient(135deg, rgba(34, 211, 238, 0.1) 0%, transparent 100%)',
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(34, 211, 238, 0.3)',
        'premium': '0 40px 80px rgba(0,0,0,0.5), 0 0 40px rgba(34, 211, 238, 0.3)',
      },
      dropShadow: {
        'glow-cyan': '0 0 20px rgba(34, 211, 238, 0.3)',
      }
    },
  },
  plugins: [],
}

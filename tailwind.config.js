/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./public/**/*.{html,js}",
  ],
  theme: {
    extend: {
      colors: {
        'sapphire-gradient': 'var(--clr-gold)', // You can adjust these based on your styles.css
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
// Design tokens taken from the mockups in /design.
// Use them as e.g. bg-ink, text-gold, border-line, font-display.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1A1816', // text, primary buttons, top bar, footer
        page: '#FBF9F6', // storefront page background
        'page-admin': '#F6F3EE', // admin page background
        sand: '#EDE6DC', // hero and banner panels
        card: '#F1ECE4', // product image backgrounds
        line: '#E2DACE', // light borders
        'line-strong': '#D6CEC2', // stronger borders
        muted: '#5E5852', // secondary text
        'muted-light': '#6B6560', // lighter secondary text
        gold: '#B08D57', // accent: the "X" in VOGUEX, active nav underline
        'gold-dark': '#8A6A3B', // small gold eyebrow labels
        sale: '#B3261E', // sale prices and badges
        success: '#2F6B3A', // in stock, free shipping
        danger: '#9E2A20', // delete, out of stock
        // extra shades used by the storefront mockups
        'gold-light': '#D9B77E', // gold on dark backgrounds (WELCOME10, footer X)
        cream: '#F4EFE6', // text on the dark announcement bar / strips
        stone: '#C9C1B6', // secondary text on dark backgrounds, footer
        body: '#4A4540', // paragraph text
        strike: '#736C65', // crossed-out old prices
        'line-soft': '#ECE5DA', // header bottom border
        // extra shades used by the admin mockups
        'line-admin': '#E7E0D5', // admin card borders
        'line-row': '#EEE8DF', // lines between table rows
        'ink-soft': '#2C2824', // active item in the dark admin sidebar
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'], // headings
        sans: ['Inter', 'system-ui', 'sans-serif'], // everything else
      },
      maxWidth: {
        content: '1280px', // content container width
      },
    },
  },
  plugins: [],
};

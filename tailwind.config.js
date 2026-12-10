/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
fontFamily: {
  iphone: ['Inter', 'sans-serif'],
  simple: ['Roboto', 'sans-serif'],
  clash: ['"Luckiest Guy"', 'cursive'],
},
      colors: {
        brand: { 50: '#E0FAFA', 100: '#B3F1F1', 200: '#80E8E8', 300: '#4DDEDE', 400: '#26D5D5', 500: '#00CED1', 600: '#00A8AB', 700: '#008285', 800: '#005C5E', 900: '#003638' },
        emerald: { 50: '#E6F7F0', 100: '#B8EAD3', 200: '#8ADCB6', 300: '#5CCE99', 400: '#2EC07C', 500: '#00B25F', 600: '#00914E', 700: '#00703D', 800: '#00502C', 900: '#00301B' },
        gold: { 400: '#E8C86A', 500: '#D4AF37', 600: '#B8942A' },
        neon: { pink: '#FF007F', purple: '#8A2BE2', blue: '#00F0FF' },
        surface: {
          base: 'var(--bg-base)',
          card: 'var(--bg-card)',
          raised: 'var(--bg-raised)',
        },
        ink: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          tertiary: 'var(--text-tertiary)',
        },
        danger: '#E84545', warning: '#F5A623', success: '#00B25F',
      },
      fontFamily: {
        sans: ['"Outfit"', 'system-ui', 'sans-serif'],
        cyber: ['"Space Grotesk"', 'sans-serif'],
        luxury: ['"Playfair Display"', 'serif'],
        brand: ['Lobster', 'cursive'],
      },
      backgroundImage: {
        'grad-brand': 'linear-gradient(135deg, #00CED1 0%, #00B25F 100%)',
        'grad-glow': 'radial-gradient(circle at 50% 0%, rgba(0,206,209,0.15) 0%, transparent 60%)',
        'grad-neon': 'linear-gradient(135deg, #FF007F 0%, #8A2BE2 100%)',
        'grad-gold': 'linear-gradient(135deg, #FDE047 0%, #CA8A04 100%)',
      },
      boxShadow: {
        'glow': '0 0 20px rgba(0,206,209,0.35)',
        'neon': '0 0 20px rgba(255,0,127,0.5), 0 0 40px rgba(138,43,226,0.3)',
        'gold': '0 0 20px rgba(234,179,8,0.5)',
      },
      borderRadius: {
        'xl2': '20px',
      },
    },
  },
  plugins: [],
}

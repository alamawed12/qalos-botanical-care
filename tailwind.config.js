/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#193522',
          dark: '#102719',
          light: '#23472f',
          deep: '#0b1b11',
          surface: '#152d1d',
        },
        cream: {
          DEFAULT: '#F6F0DF',
          soft: '#faf7ee',
          card: '#FBF8F0',
          dark: '#ede5ce',
        },
        gold: {
          DEFAULT: '#B49A61',
          light: '#c8b27f',
          dark: '#937c46',
          pale: '#dfd2b2',
        },
        sage: {
          DEFAULT: '#DCE9B8',
          light: '#e8f1cf',
          muted: '#bccd98',
          dark: '#8b9d6a',
        },
        olive: {
          DEFAULT: '#606C38',
          dark: '#283618',
        }
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        amharic: ['Noto Serif Ethiopic', 'Noto Sans Ethiopic', 'sans-serif'],
      },
      letterSpacing: {
        'widest-luxury': '0.25em',
        'super-wide': '0.35em',
      },
      boxShadow: {
        'luxury': '0 20px 40px -15px rgba(16, 39, 25, 0.12)',
        'luxury-dark': '0 20px 40px -15px rgba(0, 0, 0, 0.4)',
        'gold-glow': '0 0 25px rgba(180, 154, 97, 0.25)',
      }
    },
  },
  plugins: [],
}

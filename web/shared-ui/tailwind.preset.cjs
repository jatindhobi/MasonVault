/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#17365D',
          50: '#F2F5F9',
          100: '#E1E9F2',
          200: '#C3D3E5',
          600: '#244A7A',
          700: '#17365D',
          800: '#112846',
          900: '#0B1B30',
        },
        gold: {
          DEFAULT: '#8C6A1F',
          50: '#FBF7EE',
          100: '#F4EAD2',
          200: '#E6D2A2',
          400: '#C29B40',
          500: '#A37E29',
          600: '#8C6A1F',
          700: '#6D5217',
        },
        cream: {
          DEFAULT: '#F7F1E3',
          50: '#FCF9F3',
          100: '#F7F1E3',
          200: '#EFE4CE',
          300: '#E2D2B4',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -6px rgba(23, 54, 93, 0.08)',
        card: '0 12px 32px -12px rgba(23, 54, 93, 0.12)',
      },
    },
  },
  plugins: [],
};

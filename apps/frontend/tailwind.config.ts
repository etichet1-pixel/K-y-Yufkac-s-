import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef9ee',
          100: '#fdf0d4',
          200: '#fadea8',
          300: '#f6c471',
          400: '#f1a338',
          500: '#ed8716',
          600: '#de6c0c',
          700: '#b8520d',
          800: '#934112',
          900: '#783712',
          950: '#411a07',
        },
        brand: '#8B5E3C',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;

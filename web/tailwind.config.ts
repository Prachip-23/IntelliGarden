import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--color-paper) / <alpha-value>)',
        mint: 'rgb(var(--color-mint) / <alpha-value>)',
        sage: 'rgb(var(--color-sage) / <alpha-value>)',
        moss: {
          DEFAULT: 'rgb(var(--color-moss) / <alpha-value>)',
          dark: 'rgb(var(--color-moss-dark) / <alpha-value>)',
        },
        pine: 'rgb(var(--color-pine) / <alpha-value>)',
        bark: 'rgb(var(--color-bark) / <alpha-value>)',
        amber: {
          soft: 'rgb(var(--color-amber-soft) / <alpha-value>)',
          ink: 'rgb(var(--color-amber-ink) / <alpha-value>)',
        },
        berry: {
          soft: 'rgb(var(--color-berry-soft) / <alpha-value>)',
          ink: 'rgb(var(--color-berry-ink) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['ui-serif', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 8px 30px rgb(20 45 27 / 0.06)',
        glow: '0 0 35px rgb(113 160 104 / 0.12)',
      },
      borderRadius: {
        card: '1.25rem',
      },
    },
  },
  plugins: [],
};

export default config;
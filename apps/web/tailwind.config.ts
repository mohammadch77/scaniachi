import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        scania: {
          navy: 'var(--sc-navy)',
          deep: 'var(--sc-navy-900)',
          blue: 'var(--sc-blue)',
          blueHover: 'var(--sc-blue-hover)',
          sky: 'var(--sc-sky)',
          ice: 'var(--sc-ice)',
          ice2: 'var(--sc-ice-2)',
          red: 'var(--sc-red)',
          redSoft: 'var(--sc-red-soft)',
        },
        surface: {
          white: 'var(--bg-white)',
          canvas: 'var(--bg-canvas)',
          card: 'var(--bg-card)',
        },
        line: {
          DEFAULT: 'var(--border)',
          strong: 'var(--border-strong)',
        },
        ink: {
          DEFAULT: 'var(--ink)',
          soft: 'var(--ink-2)',
          muted: 'var(--muted)',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Tahoma', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '14px',
        panel: '18px',
        hero: '24px',
      },
      boxShadow: {
        soft: '0 2px 10px rgba(0, 43, 107, 0.05)',
        card: '0 10px 26px rgba(0, 43, 107, 0.09)',
        float: '0 18px 40px rgba(0, 43, 107, 0.14)',
      },
    },
  },
  plugins: [],
};

export default config;

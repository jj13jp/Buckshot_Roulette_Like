/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // ダークホラーのカラーパレット
        blood: {
          DEFAULT: '#7f1d1d',
          bright: '#dc2626',
          dim: '#450a0a',
        },
        ash: {
          DEFAULT: '#0a0a0a',
          panel: '#141414',
          border: '#2a2a2a',
          text: '#8b949e',
        },
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      keyframes: {
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        'pulse-blood': {
          '0%, 100%': { boxShadow: '0 0 8px rgba(220,38,38,0.4)' },
          '50%': { boxShadow: '0 0 20px rgba(220,38,38,0.8)' },
        },
      },
      animation: {
        flicker: 'flicker 3s ease-in-out infinite',
        'pulse-blood': 'pulse-blood 1.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

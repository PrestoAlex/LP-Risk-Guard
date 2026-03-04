/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          950: '#0a0a0f',
          900: '#0f0f1e',
          800: '#141428',
          700: '#1a1a32',
          600: '#20203c',
          500: '#262646',
          400: '#2d2d52',
          300: '#353560',
        },
        cyan: {
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
        },
        whale: {
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7e22ce',
        },
        btc: {
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f7931a',
          600: '#d97706',
          700: '#b45309',
        },
        neon: {
          green: '#00ff88',
          cyan: '#00d4ff',
          purple: '#8b5cf6',
          pink: '#ec4899',
          orange: '#f97316',
        },
        premium: {
          gold: '#fbbf24',
          silver: '#e5e7eb',
          bronze: '#d97706',
          platinum: '#f3f4f6',
          diamond: '#ffffff',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.4s ease-out',
        'scan': 'scan 4s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(6,182,212,0.3), 0 0 10px rgba(6,182,212,0.1)' },
          '100%': { boxShadow: '0 0 15px rgba(6,182,212,0.6), 0 0 30px rgba(6,182,212,0.2)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)', opacity: '0.5' },
          '100%': { transform: 'translateY(100vh)', opacity: '0' },
        },
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(rgba(6,182,212,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.03) 1px, transparent 1px)",
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
      opacity: {
        3: '0.03',
        4: '0.04',
        8: '0.08',
        12: '0.12',
        15: '0.15',
        35: '0.35',
      },
    },
  },
  plugins: [],
};

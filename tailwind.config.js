/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#030508',
        deep: '#07090F',
        surface: '#0D1117',
        panel: '#111827',
        border: '#1F2937',
        accent: {
          DEFAULT: '#E8C547',
          dim: '#C9A832',
          glow: 'rgba(232, 197, 71, 0.15)',
        },
        ember: '#FF6B35',
        ice: '#3ABEFF',
        muted: '#6B7280',
        subtle: '#374151',
        text: {
          primary: '#F9FAFB',
          secondary: '#D1D5DB',
          muted: '#9CA3AF',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 3s linear infinite',
        'flicker': 'flicker 0.15s infinite',
        'grain': 'grain 8s steps(10) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        flicker: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.85 },
        },
        grain: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '10%': { transform: 'translate(-5%, -10%)' },
          '20%': { transform: 'translate(-15%, 5%)' },
          '30%': { transform: 'translate(7%, -25%)' },
          '40%': { transform: 'translate(-5%, 25%)' },
          '50%': { transform: 'translate(-15%, 10%)' },
          '60%': { transform: 'translate(15%, 0%)' },
          '70%': { transform: 'translate(0%, 15%)' },
          '80%': { transform: 'translate(3%, 35%)' },
          '90%': { transform: 'translate(-10%, 10%)' },
        },
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(232,197,71,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(232,197,71,0.03) 1px, transparent 1px)',
        'radial-glow': 'radial-gradient(ellipse at center, rgba(232,197,71,0.08) 0%, transparent 70%)',
        'ember-glow': 'radial-gradient(ellipse at center, rgba(255,107,53,0.06) 0%, transparent 70%)',
        'ice-glow': 'radial-gradient(ellipse at center, rgba(58,190,255,0.06) 0%, transparent 70%)',
      },
      backgroundSize: {
        'grid': '60px 60px',
      },
      boxShadow: {
        'accent': '0 0 30px rgba(232,197,71,0.2)',
        'accent-sm': '0 0 12px rgba(232,197,71,0.15)',
        'ember': '0 0 30px rgba(255,107,53,0.2)',
        'ice': '0 0 30px rgba(58,190,255,0.2)',
        'panel': '0 4px 24px rgba(0,0,0,0.4)',
        'deep': '0 8px 48px rgba(0,0,0,0.6)',
      },
    },
  },
  plugins: [],
};

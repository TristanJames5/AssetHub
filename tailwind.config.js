/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#04040d',
          panel: '#0a0a1a',
          border: '#1a1a3e',
          purple: '#b44fff',
          cyan: '#00f5ff',
          pink: '#ff2d8a',
          blue: '#2563ff',
          yellow: '#ffd700',
        },
      },
      fontFamily: {
        display: ['"Orbitron"', 'monospace'],
        body: ['"Rajdhani"', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'monospace'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'border-flow': 'borderFlow 3s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'scan': 'scan 8s linear infinite',
        'glitch': 'glitch 3s steps(2) infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        borderFlow: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        glitch: {
          '0%': { textShadow: '2px 0 #00f5ff, -2px 0 #ff2d8a' },
          '50%': { textShadow: '-2px 0 #00f5ff, 2px 0 #ff2d8a' },
          '100%': { textShadow: '2px 0 #b44fff, -2px 0 #00f5ff' },
        },
      },
      backgroundImage: {
        'cyber-grid': `
          linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)
        `,
        'neon-gradient': 'linear-gradient(135deg, #b44fff, #2563ff, #00f5ff)',
        'card-gradient': 'linear-gradient(135deg, rgba(180,79,255,0.05), rgba(0,245,255,0.05))',
      },
    },
  },
  plugins: [],
}

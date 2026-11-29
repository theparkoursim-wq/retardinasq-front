/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts}'],
  theme: {
    extend: {
      colors: {
        void: {
          DEFAULT: '#050706',
          soft: '#0A0F0C',
          panel: '#0D1512',
        },
        neon: {
          DEFAULT: '#3BFF8C',
          dim: '#1F8C51',
          deep: '#0F5132',
          pale: '#B8FFD6',
        },
        // texto en escalones, del más claro al más apagado
        ink: {
          DEFAULT: '#F2F5F3',
          soft: '#C9CFCB',
          muted: '#8E9692',
          faint: '#5D6561',
        },
        // líneas finas que separan cada capa (en vez de sombras)
        line: {
          DEFAULT: 'rgba(255, 255, 255, 0.08)',
          strong: 'rgba(255, 255, 255, 0.16)',
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        btn: '6px',
        card: '16px',
        panel: '24px',
      },
      boxShadow: {
        glow: '0 0 24px rgba(59, 255, 140, 0.35), 0 0 60px rgba(59, 255, 140, 0.12)',
        'glow-sm': '0 0 12px rgba(59, 255, 140, 0.3)',
      },
      backdropBlur: {
        glass: '18px',
      },
      maxWidth: {
        page: '1200px',
      },
    },
  },
  plugins: [],
};

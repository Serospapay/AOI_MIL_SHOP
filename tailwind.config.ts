import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Stealth палітра - Modern Tactical Minimalism
        'stealth': {
          'black': '#0a0a0a', // Deep Matte Black
          'gunmetal': '#1a1d29', // Dark Gunmetal
          'gunmetal-light': '#252936',
          'gunmetal-dark': '#141620',
          'olive': '#556b2f', // Olive Drab (акцент)
          'olive-light': '#6b8440',
          'olive-dark': '#455025',
          'signal': '#ff6b35', // Signal Orange (важливі дії)
          'signal-dark': '#e55a2b',
          'border': 'rgba(255, 255, 255, 0.1)', // Тонкі бордери
          'border-hover': 'rgba(255, 255, 255, 0.2)',
          'glass': 'rgba(10, 10, 10, 0.7)', // Smoked glass
          'glass-light': 'rgba(10, 10, 10, 0.5)',
        },
        // Зворотна сумісність зі старими назвами
        'military': {
          'black': '#0a0a0a',
          'charcoal': '#1a1d29',
          'grey': '#252936',
          'olive': '#556b2f',
          'olive-light': '#6b8440',
          'coyote': '#827158',
          'coyote-dark': '#5E5240',
          'drab': '#8b8b8b',
          'orange': '#ff6b35',
        },
      },
      fontFamily: {
        'sans': ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        'mono': ['Roboto Mono', 'monospace'],
        'stencil': ['var(--font-orbitron)', 'Orbitron', 'sans-serif'], // Для заголовків
        'display': ['var(--font-rajdhani)', 'Rajdhani', 'sans-serif'],
      },
      borderRadius: {
        'none': '0',
        'sm': '2px',
        'DEFAULT': '4px',
        'tactical': '0px', // Жорсткі кути для тактичного стилю
      },
      borderWidth: {
        '3': '3px',
      },
      boxShadow: {
        'hud': '0 0 15px rgba(130, 113, 88, 0.1)',
        'hud-active': '0 0 20px rgba(130, 113, 88, 0.2)',
        'glow-olive': '0 0 12px rgba(85, 107, 47, 0.3)',
        'glow-signal': '0 0 16px rgba(255, 107, 53, 0.4)',
        'glass': '0 8px 32px 0 rgba(10, 10, 10, 0.37)',
      },
      backdropBlur: {
        'smoked': '12px',
        'glass': '16px',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '26': '6.5rem',
        '30': '7.5rem',
      },
      letterSpacing: {
        'tactical': '0.1em',
        'tactical-wide': '0.2em',
      },
    },
  },
  plugins: [],
}
export default config

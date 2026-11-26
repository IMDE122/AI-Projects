/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand palette - Deep navy/indigo with purple/blue accents
        brand: {
          50: 'oklch(97% 0.015 260)',
          100: 'oklch(92% 0.03 260)',
          200: 'oklch(84% 0.06 260)',
          300: 'oklch(72% 0.1 260)',
          400: 'oklch(60% 0.14 260)',
          500: 'oklch(48% 0.16 260)',
          600: 'oklch(40% 0.14 260)',
          700: 'oklch(32% 0.12 260)',
          800: 'oklch(26% 0.09 260)',
          900: 'oklch(20% 0.07 260)',
          950: 'oklch(14% 0.04 260)',
        },
        // Accent colors
        accent: {
          purple: 'oklch(55% 0.22 290)',
          blue: 'oklch(55% 0.22 240)',
          cyan: 'oklch(65% 0.18 200)',
        },
        // Semantic tokens
        background: 'oklch(99% 0.005 260)',
        foreground: 'oklch(15% 0.02 260)',
        card: 'oklch(100% 0 0)',
        'card-foreground': 'oklch(15% 0.02 260)',
        muted: 'oklch(95% 0.01 260)',
        'muted-foreground': 'oklch(45% 0.02 260)',
        border: 'oklch(88% 0.015 260)',
        primary: 'oklch(48% 0.16 260)',
        'primary-foreground': 'oklch(98% 0.01 260)',
        secondary: 'oklch(92% 0.015 260)',
        'secondary-foreground': 'oklch(20% 0.02 260)',
        destructive: 'oklch(55% 0.22 25)',
        'destructive-foreground': 'oklch(98% 0.01 260)',
        ring: 'oklch(48% 0.16 260)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'fade-out': 'fade-out 0.2s ease-in',
        'slide-up': 'slide-up 0.3s ease-out',
        'slide-down': 'slide-down 0.3s ease-in',
        'scale-in': 'scale-in 0.2s ease-out',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-out': {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(0.5rem)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-down': {
          '0%': { transform: 'translateY(-0.5rem)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
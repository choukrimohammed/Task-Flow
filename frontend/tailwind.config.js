/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        navy: {
          950: '#0d1b36',
          900: '#142549',
          800: '#1c3056',
          700: '#263963',
        },
        brand: {
          50: 'rgb(var(--tf-brand-50) / <alpha-value>)',
          100: 'rgb(var(--tf-brand-100) / <alpha-value>)',
          200: 'rgb(var(--tf-brand-200) / <alpha-value>)',
          300: 'rgb(var(--tf-brand-300) / <alpha-value>)',
          400: 'rgb(var(--tf-brand-400) / <alpha-value>)',
          500: 'rgb(var(--tf-brand-500) / <alpha-value>)',
          600: 'rgb(var(--tf-brand-600) / <alpha-value>)',
          700: 'rgb(var(--tf-brand-700) / <alpha-value>)',
          800: 'rgb(var(--tf-brand-800) / <alpha-value>)',
          900: 'rgb(var(--tf-brand-900) / <alpha-value>)',
        },
        surface: 'rgb(var(--tf-surface) / <alpha-value>)',
        ink: 'rgb(var(--tf-ink) / <alpha-value>)',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.03), 0 4px 14px rgba(15, 23, 42, 0.035)',
        soft: '0 2px 10px rgba(15, 23, 42, 0.07)',
        lift: '0 12px 32px rgba(15, 23, 42, 0.12), 0 2px 6px rgba(15, 23, 42, 0.05)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1rem',
      },
      transitionTimingFunction: {
        snappy: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [],
}

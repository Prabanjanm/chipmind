/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        chip: {
          bg: '#F8FAFC',
          card: '#FFFFFF',
          cardHover: '#F1F5F9',
          border: '#E2E8F0',
          primary: '#2563EB',
          navy: '#0F172A',
          blue: '#2563EB',
          cyan: '#0284C7',
          emerald: '#059669',
          amber: '#D97706',
          rose: '#E11D48',
          purple: '#7C3AED',
          slate: '#64748B',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Menlo', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        'card-hover': '0 4px 12px -2px rgba(37, 99, 235, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
        'blue-sm': '0 0 12px -2px rgba(37, 99, 235, 0.25)',
      },
      backgroundImage: {
        'grid-pattern': "radial-gradient(rgba(37, 99, 235, 0.08) 1px, transparent 0)",
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}

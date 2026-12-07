/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Keep the original semantic class names so existing screens remain intact.
        olive: {
          50: '#F5F3FF', 100: '#EDE9FE', 200: '#DDD6FE', 300: '#C4B5FD',
          400: '#A78BFA', 500: '#8B5CF6', 600: '#7C3AED', 700: '#6D28D9',
          800: '#5B21B6', 900: '#4C1D95', 950: '#2E1065',
        },
        sand: {
          50: '#F6F8FC', 100: '#EEF2F8', 200: '#E2E8F0', 300: '#CBD5E1',
          400: '#94A3B8', 500: '#64748B', 600: '#475569', 700: '#334155',
          800: '#1E293B', 900: '#0F172A',
        },
        ink: {
          50: '#F8FAFC', 100: '#E2E8F0', 200: '#CBD5E1', 300: '#94A3B8',
          400: '#64748B', 500: '#475569', 600: '#334155', 700: '#1E293B',
          800: '#0B1120', 900: '#070A12', 950: '#05070D',
        },
        success: {
          50: '#ECFDF5', 100: '#D1FAE5', 200: '#A7F3D0', 300: '#6EE7B7',
          400: '#34D399', 500: '#10B981', 600: '#059669', 700: '#047857',
        },
        warning: {
          50: '#FFFBEB', 100: '#FEF3C7', 200: '#FDE68A', 300: '#FCD34D',
          400: '#FBBF24', 500: '#F59E0B', 600: '#D97706',
        },
        danger: {
          50: '#FFF1F2', 100: '#FFE4E6', 200: '#FECDD3', 300: '#FDA4AF',
          400: '#FB7185', 500: '#F43F5E', 600: '#E11D48',
        },
        violet: {
          50: '#F5F3FF', 100: '#EDE9FE', 200: '#DDD6FE', 300: '#C4B5FD',
          400: '#A78BFA', 500: '#8B5CF6', 600: '#7C3AED', 700: '#6D28D9',
          800: '#5B21B6', 900: '#4C1D95',
        },
        azure: {
          50: '#EFF6FF', 100: '#DBEAFE', 200: '#BFDBFE', 300: '#93C5FD',
          400: '#60A5FA', 500: '#3B82F6', 600: '#2563EB', 700: '#1D4ED8',
        },
        obsidian: {
          50: '#F8FAFC', 100: '#E2E8F0', 200: '#CBD5E1', 300: '#94A3B8',
          400: '#64748B', 500: '#475569', 600: '#334155', 700: '#1C2538',
          800: '#121826', 900: '#0B0F1A', 950: '#070A12',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
        '4xl': ['2.5rem', { lineHeight: '1.08' }],
        '5xl': ['3.25rem', { lineHeight: '1.04' }],
        '6xl': ['4.25rem', { lineHeight: '1.01' }],
      },
      letterSpacing: {
        'ultra-tight': '-0.035em',
        'tight-2': '-0.02em',
      },
      borderRadius: {
        xl2: '1rem',
        xl3: '1.375rem',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(7,10,18,0.04), 0 2px 8px -2px rgba(7,10,18,0.04)',
        soft: '0 8px 24px -6px rgba(7,10,18,0.08), 0 2px 6px -2px rgba(7,10,18,0.04)',
        lift: '0 20px 44px -16px rgba(7,10,18,0.16), 0 4px 12px -4px rgba(124,58,237,0.08)',
        glow: '0 0 32px -6px rgba(139,92,246,0.35)',
        'glow-blue': '0 0 32px -6px rgba(59,130,246,0.3)',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'slide-up': { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'scale-in': { '0%': { opacity: '0', transform: 'scale(0.97)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        shimmer: { '0%': { backgroundPosition: '-1000px 0' }, '100%': { backgroundPosition: '1000px 0' } },
        pulseSlow: { '0%, 100%': { opacity: '0.45' }, '50%': { opacity: '0.8' } },
      },
      animation: {
        'fade-in': 'fade-in 0.38s cubic-bezier(0.16,1,0.3,1)',
        'slide-up': 'slide-up 0.48s cubic-bezier(0.16,1,0.3,1)',
        'scale-in': 'scale-in 0.28s cubic-bezier(0.16,1,0.3,1)',
        shimmer: 'shimmer 2s linear infinite',
        'pulse-slow': 'pulseSlow 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

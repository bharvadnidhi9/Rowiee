/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Light mode semantic colors
        background: '#F7F5F1',
        foreground: '#0F172A',
        card: '#FFFFFF',
        'card-foreground': '#0F172A',
        popover: '#FFFFFF',
        'popover-foreground': '#0F172A',
        primary: '#2563EB',
        'primary-foreground': '#FFFFFF',
        secondary: '#F3F4F6',
        'secondary-foreground': '#0F172A',
        muted: '#F3F4F6',
        'muted-foreground': '#64748B',
        accent: '#7C3AED',
        'accent-foreground': '#FFFFFF',
        destructive: '#B91C1C',
        'destructive-foreground': '#FFFFFF',
        border: '#E2E8F0',
        input: '#E2E8F0',
        ring: '#2563EB',
        // Dark mode semantic colors
        'background-dark': '#0F172A',
        'foreground-dark': '#F8FAFC',
        'card-dark': '#1E293B',
        'card-foreground-dark': '#F8FAFC',
        'popover-dark': '#1E293B',
        'popover-foreground-dark': '#F8FAFC',
        'muted-dark': '#334155',
        'muted-foreground-dark': '#94A3B8',
        'border-dark': '#334155',
        'input-dark': '#334155',
      },
      navy: {
        900: '#0F172A',
        800: '#1E293B',
        700: '#334155',
      },
      blue: {
        400: '#2563EB',
        500: '#1D4ED8',
        600: '#1E40AF',
      },
      violet: {
        500: '#7C3AED',
      },
      warm: {
        50: '#FBFAF8',
        100: '#F7F5F1',
        200: '#EAE4D9',
      },
      fontFamily: {
        sans: ['system-ui', 'sans-serif'],
        serif: ['Georgia', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'cursive'],
        ui: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Normal mode colors
        bg: 'var(--color-bg)',
        'bg-elevated': 'var(--color-bg-elevated)',
        fg: 'var(--color-fg)',
        'fg-muted': 'var(--color-fg-muted)',
        accent: 'var(--color-accent)',
        'accent-hover': 'var(--color-accent-hover)',
        border: 'var(--color-border)',
        card: 'var(--color-card)',
        // Timer states
        work: 'var(--color-work)',
        break: 'var(--color-break)',
        longbreak: 'var(--color-longbreak)',
        // Holiday colors
        'holiday-bg': 'var(--color-holiday-bg)',
        'holiday-fg': 'var(--color-holiday-fg)',
        'holiday-accent': 'var(--color-holiday-accent)',
        'holiday-card': 'var(--color-holiday-card)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-gentle': 'bounceGentle 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'snow': 'snow 10s linear infinite',
        'twinkle': 'twinkle 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-20px) rotate(2deg)' },
        },
        snow: {
          '0%': { transform: 'translateY(-100vh) translateX(0)', opacity: '1' },
          '100%': { transform: 'translateY(100vh) translateX(100px)', opacity: '0' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.3' },
          '50%': { opacity: '1' },
        },
      },
      boxShadow: {
        'pixel': '4px 4px 0 0 var(--color-shadow)',
        'pixel-lg': '8px 8px 0 0 var(--color-shadow)',
        'inner-pixel': 'inset -2px -2px 0 0 var(--color-shadow), inset 2px 2px 0 0 var(--color-highlight)',
      },
    },
  },
  plugins: [],
}
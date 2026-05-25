/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'tw-bg-main': 'var(--tw-bg-main)',
        'tw-bg-card': 'var(--tw-bg-card)',
        'tw-primary': 'var(--tw-primary)',
        'tw-primary-hover': 'var(--tw-primary-hover)',
        'tw-accent': 'var(--tw-accent)',
        'tw-text-dark': 'var(--tw-text-dark)',
        'tw-text-muted': 'var(--tw-text-muted)',
        
        'ca-bg-dashboard': 'var(--ca-bg-dashboard)',
        'ca-bg-surface': 'var(--ca-bg-surface)',
        'ca-border': 'var(--ca-border)',
        'ca-text-main': 'var(--ca-text-main)',
        'ca-text-subtle': 'var(--ca-text-subtle)',
        'ca-action-blue': 'var(--ca-action-blue)',
        'ca-status-urgent': 'var(--ca-status-urgent)',
        'ca-status-pending': 'var(--ca-status-pending)',
        'ca-status-success': 'var(--ca-status-success)'
      }
    },
  },
  plugins: [],
}

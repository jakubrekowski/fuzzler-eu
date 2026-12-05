/** @type {import('tailwindcss').Config} */
const config = {
  theme: {
    extend: {
      fontFamily: {
        rajdhani: ['var(--font-rajdhani)', 'Rajdhani', 'sans-serif'],
        jetbrains: ['var(--font-jetbrains-mono)', 'JetBrains Mono', 'monospace'],
      },
      // Colours live in globals.css (@theme inline) and resolve to the active site theme.
      typography: {
        DEFAULT: {
          css: [
            {
              '--tw-prose-body': 'var(--ink-dim)',
              '--tw-prose-headings': 'var(--ink)',
              '--tw-prose-links': 'var(--accent)',
              '--tw-prose-bold': 'var(--ink)',
              fontSize: '22px',
              lineHeight: '1.4',
              h1: {
                fontWeight: 'normal',
                marginBottom: '0.25em',
              },
            },
          ],
        },
        base: {
          css: [
            {
              h1: {
                fontSize: '2.5rem',
              },
              h2: {
                fontSize: '1.25rem',
                fontWeight: 600,
              },
            },
          ],
        },
        md: {
          css: [
            {
              h1: {
                fontSize: '3.5rem',
              },
              h2: {
                fontSize: '1.5rem',
              },
            },
          ],
        },
      },
    },
  },
}

export default config

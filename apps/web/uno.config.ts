import { defineConfig, presetWind4, transformerVariantGroup } from 'unocss'

const hslVar = (variable: string) => `hsl(var(${variable}))`

export default defineConfig({
  content: {
    filesystem: [
      './src/**/*.{ts,tsx}',
      '../../packages/ui/src/**/*.{ts,tsx}',
      '../../packages/contracts/src/**/*.ts',
    ],
  },
  presets: [presetWind4()],
  preflights: [
    {
      getCSS: () =>
        '*,::before,::after,::backdrop{border-color:hsl(var(--border))}',
    },
  ],
  transformers: [transformerVariantGroup()],
  theme: {
    font: {
      sans: '"Manrope", ui-sans-serif, system-ui, sans-serif',
      mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace',
    },
    colors: {
      border: hslVar('--border'),
      input: hslVar('--input'),
      ring: hslVar('--ring'),
      background: hslVar('--background'),
      foreground: hslVar('--foreground'),
      muted: {
        DEFAULT: hslVar('--muted'),
        foreground: hslVar('--muted-foreground'),
      },
      popover: {
        DEFAULT: hslVar('--popover'),
        foreground: hslVar('--popover-foreground'),
      },
      card: {
        DEFAULT: hslVar('--card'),
        foreground: hslVar('--card-foreground'),
      },
      primary: {
        DEFAULT: hslVar('--primary'),
        foreground: hslVar('--primary-foreground'),
      },
      secondary: {
        DEFAULT: hslVar('--secondary'),
        foreground: hslVar('--secondary-foreground'),
      },
      accent: {
        DEFAULT: hslVar('--accent'),
        foreground: hslVar('--accent-foreground'),
      },
      destructive: {
        DEFAULT: hslVar('--destructive'),
        foreground: hslVar('--destructive-foreground'),
      },
      success: {
        DEFAULT: hslVar('--success'),
        foreground: hslVar('--success-foreground'),
      },
      warning: {
        DEFAULT: hslVar('--warning'),
        foreground: hslVar('--warning-foreground'),
      },
      sidebar: {
        DEFAULT: hslVar('--sidebar'),
        foreground: hslVar('--sidebar-foreground'),
        border: hslVar('--sidebar-border'),
        accent: hslVar('--sidebar-accent'),
        ring: hslVar('--sidebar-ring'),
      },
    },
    radius: {
      xl: '0.875rem',
      '2xl': '1rem',
    },
  },
})

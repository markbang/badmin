import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react'
import { createLocalStorage, createPreference } from '@ui-sdk/core'
import { usePreference } from '@ui-sdk/react/preferences'

export const THEME_STORAGE_KEY = 'badmin.theme.mode'
export const PALETTE_STORAGE_KEY = 'badmin.theme.palette'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ThemePalette = 'default' | 'amber' | 'teal' | 'plum'

export const themeOptions = [
  { value: 'light' },
  { value: 'dark' },
  { value: 'system' },
] as const satisfies Array<{ value: ThemeMode }>

export const paletteOptions = [
  { value: 'default' },
  { value: 'amber' },
  { value: 'teal' },
  { value: 'plum' },
] as const satisfies Array<{ value: ThemePalette }>

interface ThemeContextValue {
  mode: ThemeMode
  palette: ThemePalette
  resolvedMode: 'light' | 'dark'
  setMode: (mode: ThemeMode) => void
  setPalette: (palette: ThemePalette) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function resolveModeValue(mode: ThemeMode, prefersDark: boolean) {
  return mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode
}

function resolveMode(mode: ThemeMode) {
  return resolveModeValue(
    mode,
    window.matchMedia('(prefers-color-scheme: dark)').matches,
  )
}

function applyTheme(mode: ThemeMode, palette: ThemePalette) {
  const root = document.documentElement
  const resolvedMode = resolveMode(mode)

  root.classList.toggle('dark', resolvedMode === 'dark')

  if (palette === 'default') {
    root.removeAttribute('data-palette')
  } else {
    root.setAttribute('data-palette', palette)
  }
}

export const THEME_SCRIPT = `(function(){const modeKey='${THEME_STORAGE_KEY}';const paletteKey='${PALETTE_STORAGE_KEY}';const root=document.documentElement;const mode=(localStorage.getItem(modeKey)||'system');const palette=(localStorage.getItem(paletteKey)||'default');const resolved=mode==='system'?(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):mode;root.classList.toggle('dark',resolved==='dark');if(palette==='default'){root.removeAttribute('data-palette')}else{root.setAttribute('data-palette',palette)}})();`

const modePreference = createPreference<ThemeMode>({
  values: themeOptions.map((option) => option.value),
  defaultValue: 'system',
  attribute: 'data-theme-mode',
  storage: createLocalStorage(THEME_STORAGE_KEY),
})

const palettePreference = createPreference<ThemePalette>({
  values: paletteOptions.map((option) => option.value),
  defaultValue: 'default',
  attribute: 'data-palette',
  storage: createLocalStorage(PALETTE_STORAGE_KEY),
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { value: mode } = usePreference(modePreference)
  const { value: palette } = usePreference(palettePreference)

  useEffect(() => {
    applyTheme(mode, palette)

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme(mode, palette)

    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [mode, palette])

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      palette,
      resolvedMode:
        typeof window === 'undefined'
          ? 'light'
          : resolveMode(mode),
      setMode: (next) => modePreference.set(next),
      setPalette: (next) => palettePreference.set(next),
    }),
    [mode, palette],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const value = useContext(ThemeContext)

  if (!value) {
    throw new Error('useTheme 必须在 ThemeProvider 内使用')
  }

  return value
}

import { StrictMode, act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'bun:test'
import {
  PALETTE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  ThemeProvider,
  resolveModeValue,
} from '@/lib/theme'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('resolveModeValue', () => {
  it('respects explicit light and dark modes', () => {
    expect(resolveModeValue('light', true)).toBe('light')
    expect(resolveModeValue('dark', false)).toBe('dark')
  })

  it('falls back to system preference when mode is system', () => {
    expect(resolveModeValue('system', true)).toBe('dark')
    expect(resolveModeValue('system', false)).toBe('light')
  })
})

describe('ThemeProvider', () => {
  it('keeps the saved theme when the app mounts', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    localStorage.setItem(PALETTE_STORAGE_KEY, 'teal')
    const app = (
      <StrictMode>
        <ThemeProvider>app</ThemeProvider>
      </StrictMode>
    )
    const host = document.createElement('div')
    host.innerHTML = renderToString(app)
    let root: ReturnType<typeof hydrateRoot> | undefined

    act(() => {
      root = hydrateRoot(host, app)
    })

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('teal')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.dataset.palette).toBe('teal')

    act(() => root?.unmount())
  })
})

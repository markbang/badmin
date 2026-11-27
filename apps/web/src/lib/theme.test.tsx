import { describe, expect, it } from 'bun:test'
import { resolveModeValue } from '@/lib/theme'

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

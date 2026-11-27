import { describe, expect, it } from 'bun:test'
import { envSchema } from '@/lib/env'

describe('client env', () => {
  it('accepts an absolute API URL or a same-origin path', () => {
    expect(envSchema.parse({ VITE_API_BASE_URL: 'http://localhost:4000' })).toBeTruthy()
    expect(envSchema.parse({ VITE_API_BASE_URL: '/api' })).toBeTruthy()
  })

  it('rejects relative and protocol-relative paths', () => {
    expect(() => envSchema.parse({ VITE_API_BASE_URL: 'api' })).toThrow()
    expect(() => envSchema.parse({ VITE_API_BASE_URL: '//evil.test' })).toThrow()
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/lib/api'

function createStorage() {
  const store = new Map<string, string>()

  return {
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    removeItem: (key: string) => store.delete(key),
    setItem: (key: string, value: string) => store.set(key, value),
  }
}

const userListPayload = {
  items: [],
  pagination: {
    page: 2,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  },
}

describe('api client', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage())
    localStorage.clear()
    localStorage.setItem('badmin.locale', 'en-US')
    vi.restoreAllMocks()
  })

  it('passes query parameters, locale, credentials, and abort signal', async () => {
    const signal = new AbortController().signal
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(userListPayload), {
        headers: { 'Content-Type': 'application/json' },
        status: 200,
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await api.listUsers({ page: 2, pageSize: 10, q: 'Ada' }, signal)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe(
      'http://localhost:4000/users?page=2&pageSize=10&q=Ada&status=all',
    )
    expect(init.credentials).toBe('include')
    expect(init.signal).toBe(signal)
    expect(init.headers).toMatchObject({ 'X-Locale': 'en-US' })
  })

  it('uses server error messages when available', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'No access' }), {
          headers: { 'Content-Type': 'application/json' },
          status: 403,
        }),
      ),
    )

    await expect(api.listUsers()).rejects.toMatchObject({
      message: 'No access',
      status: 403,
    })
  })
})

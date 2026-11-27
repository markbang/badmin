import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test'
import { api } from '@/lib/api'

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
  let fetchMock: ReturnType<typeof spyOn<typeof globalThis, 'fetch'>> | undefined

  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('badmin.locale', 'en-US')
  })

  afterEach(() => {
    fetchMock?.mockRestore()
  })

  it('passes query parameters, locale, credentials, and abort signal', async () => {
    const signal = new AbortController().signal
    fetchMock = spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(userListPayload), {
        headers: { 'Content-Type': 'application/json' },
        status: 200,
      }),
    )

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
    fetchMock = spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'No access' }), {
        headers: { 'Content-Type': 'application/json' },
        status: 403,
      }),
    )

    await expect(api.listUsers()).rejects.toMatchObject({
      message: 'No access',
      status: 403,
    })
  })
})

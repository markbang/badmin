import { describe, expect, it } from 'bun:test'
import { getUserRefreshQuery } from '@/features/users/user-management'

describe('getUserRefreshQuery', () => {
  it('moves back one page when the current page becomes empty', () => {
    expect(
      getUserRefreshQuery({
        affected: 1,
        currentLength: 1,
        latestQuery: { page: 3, pageSize: 10, q: '', status: 'all' },
        loadedQuery: { page: 3, pageSize: 10, q: '', status: 'all' },
      }),
    ).toMatchObject({ page: 2 })
  })

  it('keeps the current page when records remain', () => {
    expect(
      getUserRefreshQuery({
        affected: 1,
        currentLength: 2,
        latestQuery: { page: 3, pageSize: 10, q: '', status: 'all' },
        loadedQuery: { page: 3, pageSize: 10, q: '', status: 'all' },
      }),
    ).toMatchObject({ page: 3 })
  })

  it('uses the latest query when filters changed during a mutation', () => {
    expect(
      getUserRefreshQuery({
        affected: 1,
        currentLength: 1,
        latestQuery: { page: 1, pageSize: 10, q: 'new', status: 'active' },
        loadedQuery: { page: 3, pageSize: 10, q: '', status: 'all' },
      }),
    ).toMatchObject({ page: 1, q: 'new', status: 'active' })
  })
})

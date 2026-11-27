import { describe, expect, it } from 'bun:test'
import { getRoleRefreshQuery } from '@/features/roles/role-management'

describe('getRoleRefreshQuery', () => {
  it('moves back one page when deleting the last item on a later page', () => {
    expect(
      getRoleRefreshQuery({
        affected: 1,
        currentLength: 1,
        latestQuery: { page: 2, pageSize: 10, q: '', type: 'all' },
        loadedQuery: { page: 2, pageSize: 10, q: '', type: 'all' },
      }),
    ).toMatchObject({ page: 1 })
  })

  it('does not move before page one', () => {
    expect(
      getRoleRefreshQuery({
        affected: 10,
        currentLength: 1,
        latestQuery: { page: 1, pageSize: 10, q: '', type: 'all' },
        loadedQuery: { page: 1, pageSize: 10, q: '', type: 'all' },
      }),
    ).toMatchObject({ page: 1 })
  })

  it('uses the latest query when filters changed during a mutation', () => {
    expect(
      getRoleRefreshQuery({
        affected: 1,
        currentLength: 1,
        latestQuery: { page: 1, pageSize: 10, q: 'ops', type: 'custom' },
        loadedQuery: { page: 2, pageSize: 10, q: '', type: 'all' },
      }),
    ).toMatchObject({ page: 1, q: 'ops', type: 'custom' })
  })
})

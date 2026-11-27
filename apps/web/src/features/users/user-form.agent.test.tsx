import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { createAgent } from '@ui-sdk/react/agent'
import { describe, expect, it, mock } from 'bun:test'
import type { RoleDetail } from '@repo/contracts'
import { UserForm } from '@/features/users/user-form'
import { I18nProvider } from '@/lib/i18n'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const roles: RoleDetail[] = [
  {
    id: '44444444-4444-4444-8444-444444444444',
    name: 'Operator',
    slug: 'operator',
    description: '',
    isSystem: false,
    permissions: ['users:read'],
    memberCount: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: '55555555-5555-4555-8555-555555555555',
    name: 'Auditor',
    slug: 'auditor',
    description: '',
    isSystem: false,
    permissions: ['users:read'],
    memberCount: 0,
    createdAt: new Date().toISOString(),
  },
]

describe('create user form', () => {
  it('lets an agent find every field by name and create a user', async () => {
    localStorage.setItem('badmin.locale', 'en-US')
    const agent = createAgent()
    const onSubmit = mock(() => Promise.resolve())
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)

    await act(() => {
      root.render(
        <I18nProvider>
          <UserForm roles={roles} selectedUser={null} onSubmit={onSubmit} />
        </I18nProvider>,
      )
    })

    const components = agent
      .snapshot()
      .filter((entry) => !entry.offPage && entry.component !== 'more')
    for (const entry of components) {
      expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy()
    }
    const labels = components.map((entry) => entry.label)
    for (const label of [
      'Name',
      'Email',
      'Account status',
      'Role assignment',
      'Operator',
      'Auditor',
      'Create user',
    ]) {
      expect(labels).toContain(label)
    }

    globalThis.IS_REACT_ACT_ENVIRONMENT = false
    const result = await agent.act({
        steps: [
          { ref: 'Name', action: 'setValue', args: ['Ada Lovelace'] },
          { ref: 'Email', action: 'setValue', args: ['ada@badmin.dev'] },
          { ref: 'Account status', action: 'setValue', args: ['Disabled'] },
          { ref: 'Operator', action: 'setPressed', args: [false] },
          { ref: 'Auditor', action: 'setPressed', args: [true] },
          { ref: 'Create user', action: 'press' },
        ],
    })
    globalThis.IS_REACT_ACT_ENVIRONMENT = true

    expect(result.ok, result.error?.message).toBe(true)
    expect(onSubmit).toHaveBeenCalledWith({
      email: 'ada@badmin.dev',
      name: 'Ada Lovelace',
      password: 'ChangeMe123!',
      roleIds: [roles[1].id],
      status: 'disabled',
    })

    act(() => root.unmount())
    host.remove()
  })
})

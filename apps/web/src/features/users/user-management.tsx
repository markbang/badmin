import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import type {
  CreateUserInput,
  RoleDetail,
  UpdateUserInput,
  UserBatchActionInput,
  UserDetail,
  UserListQuery,
} from '@repo/contracts'
import { LoadingCard } from '@/components/loading-card'
import { PageHeading } from '@/components/page-heading'
import { UserForm } from '@/features/users/user-form'
import { UserTable } from '@/features/users/user-table'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

const defaultQuery: UserListQuery = {
  page: 1,
  pageSize: 10,
  q: '',
  status: 'all',
}

async function loadRoleOptions() {
  const items: RoleDetail[] = []
  let page = 1
  let totalPages = 1

  while (page <= totalPages) {
    const result = await api.listRoles({ page, pageSize: 50 })
    items.push(...result.items)
    totalPages = result.pagination.totalPages
    page += 1
  }

  return items
}

export function UserManagement() {
  const auth = useAuth()
  const { t } = useI18n()
  const canWrite = auth.user?.permissions.includes('users:write') ?? false
  const [query, setQuery] = useState<UserListQuery>(defaultQuery)
  const [users, setUsers] = useState<UserDetail[]>([])
  const [pagination, setPagination] = useState<Awaited<ReturnType<typeof api.listUsers>>['pagination']>({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  })
  const [roles, setRoles] = useState<RoleDetail[]>([])
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null)
  const [usersLoading, setUsersLoading] = useState(true)
  const [rolesLoading, setRolesLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadUsers(nextQuery: UserListQuery) {
    setUsersLoading(true)

    try {
      const result = await api.listUsers(nextQuery)
      setUsers(result.items)
      setPagination(result.pagination)
      setError(null)
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : t('users.loadFailed'))
    } finally {
      setUsersLoading(false)
    }
  }

  async function refreshAfterMutation(affected: number) {
    const nextQuery =
      query.page > 1 && users.length <= affected
        ? { ...query, page: query.page - 1 }
        : query

    if (nextQuery.page !== query.page) {
      setQuery(nextQuery)
      return
    }

    await loadUsers(nextQuery)
  }

  useEffect(() => {
    void loadUsers(query)
  }, [query, t])

  useEffect(() => {
    let cancelled = false

    async function loadRoles() {
      setRolesLoading(true)

      try {
        const items = await loadRoleOptions()

        if (cancelled) {
          return
        }

        setRoles(items)
        setError(null)
      } catch (cause) {
        if (cancelled) {
          return
        }

        setError(cause instanceof ApiError ? cause.message : t('users.rolesLoadFailed'))
      } finally {
        if (!cancelled) {
          setRolesLoading(false)
        }
      }
    }

    void loadRoles()

    return () => {
      cancelled = true
    }
  }, [t])

  async function saveUser(payload: CreateUserInput | UpdateUserInput) {
    try {
      if (selectedUser) {
        await api.updateUser(selectedUser.id, payload as UpdateUserInput)
        toast.success(t('users.updated'))
      } else {
        await api.createUser(payload as CreateUserInput)
        toast.success(t('users.created'))
      }

      setSelectedUser(null)
      await refreshAfterMutation(1)
    } catch (cause) {
      toast.error(cause instanceof ApiError ? cause.message : t('users.saveFailed'))
    }
  }

  async function batchAction(input: UserBatchActionInput) {
    try {
      await api.batchUsers(input)

      if (input.action === 'activate') {
        toast.success(t('users.batch.activateSuccess'))
      }

      if (input.action === 'disable') {
        toast.success(t('users.batch.disableSuccess'))
      }

      if (input.action === 'revoke-sessions') {
        toast.success(t('users.batch.revokeSuccess'))
      }

      if (input.action === 'delete') {
        if (selectedUser && input.userIds.includes(selectedUser.id)) {
          setSelectedUser(null)
        }

        toast.success(t('users.batch.deleteSuccess'))
      }

      await refreshAfterMutation(input.userIds.length)
    } catch (cause) {
      toast.error(cause instanceof ApiError ? cause.message : t('users.batch.failed'))
    }
  }

  async function resetPassword(user: UserDetail, nextPassword: string, revokeSessionsNow: boolean) {
    try {
      await api.resetUserPassword(user.id, {
        nextPassword,
        revokeSessions: revokeSessionsNow,
      })
      toast.success(
        revokeSessionsNow
          ? t('users.password.resetSuccessWithRevoke')
          : t('users.password.resetSuccess'),
      )
      await refreshAfterMutation(1)
    } catch (cause) {
      toast.error(cause instanceof ApiError ? cause.message : t('users.password.resetFailed'))
      throw cause
    }
  }

  async function revokeSessions(user: UserDetail) {
    try {
      await api.revokeUserSessions(user.id)
      toast.success(t('users.revokeSuccess'))
      await refreshAfterMutation(1)
    } catch (cause) {
      toast.error(cause instanceof ApiError ? cause.message : t('users.revokeFailed'))
      throw cause
    }
  }

  async function deleteUser(user: UserDetail) {
    try {
      await api.deleteUser(user.id)

      if (selectedUser?.id === user.id) {
        setSelectedUser(null)
      }

      toast.success(t('users.deleteSuccess'))
      await refreshAfterMutation(1)
    } catch (cause) {
      toast.error(cause instanceof ApiError ? cause.message : t('users.deleteFailed'))
      throw cause
    }
  }

  const initialLoading = rolesLoading || (usersLoading && users.length === 0)

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        eyebrow="Users"
        title={t('users.title')}
        description={t('users.description')}
      />

      {error && !initialLoading ? (
        <div className="rounded-[1.8rem] border border-destructive/30 bg-destructive/10 px-5 py-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {initialLoading ? (
        <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
          <LoadingCard />
          <LoadingCard />
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
          <UserForm
            disabled={!canWrite}
            roles={roles}
            selectedUser={selectedUser}
            onSubmit={saveUser}
          />
          <UserTable
            canWrite={canWrite}
            items={users}
            loading={usersLoading}
            pagination={pagination}
            query={query}
            onBatchAction={batchAction}
            onDelete={deleteUser}
            onEdit={setSelectedUser}
            onQueryChange={setQuery}
            onResetPassword={resetPassword}
            onRevokeSessions={revokeSessions}
          />
        </div>
      )}
    </div>
  )
}

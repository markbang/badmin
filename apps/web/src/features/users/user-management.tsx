import { useCallback, useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import type {
  CreateUserInput,
  RoleDetail,
  UpdateUserInput,
  UserBatchActionInput,
  UserDetail,
  UserListQuery,
} from '@repo/contracts'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { LoadingState } from '@/components/loading-state'
import { PageHeading } from '@/components/page-heading'
import { UserForm } from '@/features/users/user-form'
import { UserTable } from '@/features/users/user-table'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'
import { useDebouncedValue } from '@/lib/use-debounced-value'

const defaultQuery: UserListQuery = {
  page: 1,
  pageSize: 10,
  q: '',
  status: 'all',
}

export async function loadRoleOptions(signal?: AbortSignal) {
  const firstPage = await api.listRoles({ page: 1, pageSize: 50 }, signal)
  const remainingPages = Array.from(
    { length: Math.max(0, firstPage.pagination.totalPages - 1) },
    (_, index) => index + 2,
  )

  const remainingResults = await Promise.all(
    remainingPages.map((page) =>
      api.listRoles({ page, pageSize: 50 }, signal),
    ),
  )

  return [firstPage, ...remainingResults].flatMap((result) => result.items)
}

export function getUserRefreshQuery({
  affected,
  currentLength,
  loadedQuery,
  latestQuery,
}: {
  affected: number
  currentLength: number
  loadedQuery: UserListQuery
  latestQuery: UserListQuery
}) {
  if (
    loadedQuery.page === latestQuery.page &&
    loadedQuery.pageSize === latestQuery.pageSize &&
    loadedQuery.q === latestQuery.q &&
    loadedQuery.status === latestQuery.status &&
    latestQuery.page > 1 &&
    currentLength <= affected
  ) {
    return { ...latestQuery, page: latestQuery.page - 1 }
  }

  return latestQuery
}

export function UserManagement() {
  const auth = useAuth()
  const { t } = useI18n()
  const canWrite = auth.user?.permissions.includes('users:write') ?? false
  const [query, setQuery] = useState<UserListQuery>(defaultQuery)
  const [users, setUsers] = useState<UserDetail[]>([])
  const [pagination, setPagination] = useState<
    Awaited<ReturnType<typeof api.listUsers>>['pagination']
  >({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  })
  const [roles, setRoles] = useState<RoleDetail[]>([])
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [usersLoading, setUsersLoading] = useState(true)
  const [rolesLoading, setRolesLoading] = useState(true)
  const [usersError, setUsersError] = useState<string | null>(null)
  const [rolesError, setRolesError] = useState<string | null>(null)
  const usersRequestIdRef = useRef(0)
  const rolesRequestIdRef = useRef(0)
  const loadedUsersQueryRef = useRef<UserListQuery>(defaultQuery)
  const queryRef = useRef<UserListQuery>(query)
  const usersLengthRef = useRef(0)
  const debouncedQuery = useDebouncedValue(query, 250)

  queryRef.current = query
  usersLengthRef.current = users.length

  const loadUsers = useCallback(async (nextQuery: UserListQuery, signal?: AbortSignal) => {
    const requestId = usersRequestIdRef.current + 1
    usersRequestIdRef.current = requestId
    setUsersLoading(true)

    try {
      const result = await api.listUsers(nextQuery, signal)

      if (signal?.aborted || requestId !== usersRequestIdRef.current) {
        return
      }

      setUsers(result.items)
      loadedUsersQueryRef.current = nextQuery
      setPagination(result.pagination)
      setUsersError(null)
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'AbortError') {
        return
      }

      if (requestId === usersRequestIdRef.current) {
        setUsersError(
          cause instanceof ApiError ? cause.message : t('users.loadFailed'),
        )
      }
    } finally {
      if (!signal?.aborted && requestId === usersRequestIdRef.current) {
        setUsersLoading(false)
      }
    }
  }, [t])

  async function refreshAfterMutation(affected: number) {
    const nextQuery = getUserRefreshQuery({
      affected,
      currentLength: usersLengthRef.current,
      latestQuery: queryRef.current,
      loadedQuery: loadedUsersQueryRef.current,
    })

    if (nextQuery.page !== queryRef.current.page) {
      setQuery(nextQuery)
      return
    }

    await loadUsers(nextQuery)
  }

  useEffect(() => {
    const controller = new AbortController()

    void loadUsers(debouncedQuery, controller.signal)

    return () => controller.abort()
  }, [debouncedQuery, loadUsers])

  useEffect(() => {
    const controller = new AbortController()
    const requestId = rolesRequestIdRef.current + 1
    rolesRequestIdRef.current = requestId

    async function loadRoles() {
      setRolesLoading(true)

      try {
        const items = await loadRoleOptions(controller.signal)

        if (
          controller.signal.aborted ||
          requestId !== rolesRequestIdRef.current
        ) {
          return
        }

        setRoles(items)
        setRolesError(null)
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === 'AbortError') {
          return
        }

        if (requestId === rolesRequestIdRef.current) {
          setRolesError(
            cause instanceof ApiError
              ? cause.message
              : t('users.rolesLoadFailed'),
          )
        }
      } finally {
        if (
          !controller.signal.aborted &&
          requestId === rolesRequestIdRef.current
        ) {
          setRolesLoading(false)
        }
      }
    }

    void loadRoles()

    return () => {
      controller.abort()
    }
  }, [t])

  async function saveUser(payload: CreateUserInput | UpdateUserInput) {
    try {
      if (selectedUser) {
        await api.updateUser(selectedUser.id, payload)
        toast.success(t('users.updated'))
      } else {
        await api.createUser(payload as CreateUserInput)
        toast.success(t('users.created'))
      }

      setFormOpen(false)
      setSelectedUser(null)
      await refreshAfterMutation(1)
    } catch (cause) {
      toast.error(
        cause instanceof ApiError ? cause.message : t('users.saveFailed'),
      )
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
      toast.error(
        cause instanceof ApiError ? cause.message : t('users.batch.failed'),
      )
    }
  }

  async function resetPassword(
    user: UserDetail,
    nextPassword: string,
    revokeSessionsNow: boolean,
  ) {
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
      toast.error(
        cause instanceof ApiError
          ? cause.message
          : t('users.password.resetFailed'),
      )
      throw cause
    }
  }

  async function revokeSessions(user: UserDetail) {
    try {
      await api.revokeUserSessions(user.id)
      toast.success(t('users.revokeSuccess'))
      await refreshAfterMutation(1)
    } catch (cause) {
      toast.error(
        cause instanceof ApiError ? cause.message : t('users.revokeFailed'),
      )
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
      toast.error(
        cause instanceof ApiError ? cause.message : t('users.deleteFailed'),
      )
      throw cause
    }
  }

  const initialLoading = rolesLoading || (usersLoading && users.length === 0)
  const error = usersError ?? rolesError

  function openForm(user: UserDetail | null) {
    setSelectedUser(user)
    setFormOpen(true)
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        title={t('users.title')}
        actions={
          canWrite ? (
            <Button onClick={() => openForm(null)}>
              <Plus aria-hidden="true" data-icon="inline-start" />
              {t('users.new')}
            </Button>
          ) : null
        }
      />

      {error && !initialLoading ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {initialLoading ? (
        <LoadingState />
      ) : (
        <UserTable
          canWrite={canWrite}
          items={users}
          loading={usersLoading}
          pagination={pagination}
          query={query}
          onBatchAction={batchAction}
          onDelete={deleteUser}
          onEdit={openForm}
          onQueryChange={setQuery}
          onResetPassword={resetPassword}
          onRevokeSessions={revokeSessions}
        />
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent closeLabel={t('common.closeDialog')}>
          <DialogHeader>
            <DialogTitle>
              {selectedUser
                ? t('users.form.editTitle')
                : t('users.form.createTitle')}
            </DialogTitle>
          </DialogHeader>
          <UserForm
            disabled={!canWrite}
            roles={roles}
            selectedUser={selectedUser}
            onSubmit={saveUser}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import type {
  CreateRoleInput,
  PermissionDefinition,
  RoleDetail,
  RoleListQuery,
  UpdateRoleInput,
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
import { RoleForm } from '@/features/roles/role-form'
import { RoleList } from '@/features/roles/role-list'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'
import { useDebouncedValue } from '@/lib/use-debounced-value'

const defaultQuery: RoleListQuery = {
  page: 1,
  pageSize: 10,
  q: '',
  type: 'all',
}

export function getRoleRefreshQuery({
  affected,
  currentLength,
  latestQuery,
  loadedQuery,
}: {
  affected: number
  currentLength: number
  latestQuery: RoleListQuery
  loadedQuery: RoleListQuery
}) {
  if (
    loadedQuery.page === latestQuery.page &&
    loadedQuery.pageSize === latestQuery.pageSize &&
    loadedQuery.q === latestQuery.q &&
    loadedQuery.type === latestQuery.type &&
    latestQuery.page > 1 &&
    currentLength <= affected
  ) {
    return { ...latestQuery, page: latestQuery.page - 1 }
  }

  return latestQuery
}

export function RoleManagement() {
  const auth = useAuth()
  const { t } = useI18n()
  const canWrite = auth.user?.permissions.includes('roles:write') ?? false
  const [query, setQuery] = useState<RoleListQuery>(defaultQuery)
  const [roles, setRoles] = useState<RoleDetail[]>([])
  const [permissions, setPermissions] = useState<PermissionDefinition[]>([])
  const [pagination, setPagination] = useState<
    Awaited<ReturnType<typeof api.listRoles>>['pagination']
  >({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  })
  const [selectedRole, setSelectedRole] = useState<RoleDetail | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestIdRef = useRef(0)
  const loadedQueryRef = useRef<RoleListQuery>(defaultQuery)
  const queryRef = useRef<RoleListQuery>(query)
  const rolesLengthRef = useRef(0)
  const debouncedQuery = useDebouncedValue(query, 250)

  queryRef.current = query
  rolesLengthRef.current = roles.length

  const load = useCallback(async (nextQuery: RoleListQuery, signal?: AbortSignal) => {
    const requestId = requestIdRef.current + 1
    requestIdRef.current = requestId
    setLoading(true)

    try {
      const result = await api.listRoles(nextQuery, signal)

      if (signal?.aborted || requestId !== requestIdRef.current) {
        return
      }

      setRoles(result.items)
      loadedQueryRef.current = nextQuery
      setPermissions(result.permissions)
      setPagination(result.pagination)
      setError(null)
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'AbortError') {
        return
      }

      if (requestId === requestIdRef.current) {
        setError(
          cause instanceof ApiError ? cause.message : t('roles.loadFailed'),
        )
      }
    } finally {
      if (!signal?.aborted && requestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [t])

  async function refreshAfterMutation(affected: number) {
    const nextQuery = getRoleRefreshQuery({
      affected,
      currentLength: rolesLengthRef.current,
      latestQuery: queryRef.current,
      loadedQuery: loadedQueryRef.current,
    })

    if (nextQuery.page !== queryRef.current.page) {
      setQuery(nextQuery)
      return
    }

    await load(nextQuery)
  }

  useEffect(() => {
    const controller = new AbortController()

    void load(debouncedQuery, controller.signal)

    return () => controller.abort()
  }, [debouncedQuery, load])

  async function saveRole(payload: CreateRoleInput | UpdateRoleInput) {
    try {
      if (selectedRole) {
        await api.updateRole(selectedRole.id, payload)
        toast.success(t('roles.updated'))
      } else {
        await api.createRole(payload)
        toast.success(t('roles.created'))
      }

      setFormOpen(false)
      setSelectedRole(null)
      await refreshAfterMutation(1)
    } catch (cause) {
      toast.error(
        cause instanceof ApiError ? cause.message : t('roles.saveFailed'),
      )
    }
  }

  async function deleteRole(role: RoleDetail) {
    try {
      await api.deleteRole(role.id)

      if (selectedRole?.id === role.id) {
        setSelectedRole(null)
      }

      toast.success(t('roles.deleteSuccess'))
      await refreshAfterMutation(1)
    } catch (cause) {
      toast.error(
        cause instanceof ApiError ? cause.message : t('roles.deleteFailed'),
      )
      throw cause
    }
  }

  function openForm(role: RoleDetail | null) {
    setSelectedRole(role)
    setFormOpen(true)
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        title={t('roles.title')}
        actions={
          canWrite ? (
            <Button onClick={() => openForm(null)}>
              <Plus aria-hidden="true" data-icon="inline-start" />
              {t('roles.new')}
            </Button>
          ) : null
        }
      />

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : loading && roles.length === 0 ? (
        <LoadingState />
      ) : (
        <RoleList
          canWrite={canWrite}
          items={roles}
          loading={loading}
          pagination={pagination}
          query={query}
          onDelete={deleteRole}
          onEdit={openForm}
          onQueryChange={setQuery}
        />
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent closeLabel={t('common.closeDialog')}>
          <DialogHeader>
            <DialogTitle>
              {selectedRole
                ? t('roles.form.editTitle')
                : t('roles.form.createTitle')}
            </DialogTitle>
          </DialogHeader>
          <RoleForm
            disabled={!canWrite}
            permissions={permissions}
            selectedRole={selectedRole}
            onSubmit={saveRole}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

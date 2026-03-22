import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import type { CreateRoleInput, PermissionDefinition, RoleDetail, RoleListQuery, UpdateRoleInput } from '@repo/contracts'
import { LoadingCard } from '@/components/loading-card'
import { PageHeading } from '@/components/page-heading'
import { RoleForm } from '@/features/roles/role-form'
import { RoleList } from '@/features/roles/role-list'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

const defaultQuery: RoleListQuery = {
  page: 1,
  pageSize: 10,
  q: '',
  type: 'all',
}

export function RoleManagement() {
  const auth = useAuth()
  const { t } = useI18n()
  const canWrite = auth.user?.permissions.includes('roles:write') ?? false
  const [query, setQuery] = useState<RoleListQuery>(defaultQuery)
  const [roles, setRoles] = useState<RoleDetail[]>([])
  const [permissions, setPermissions] = useState<PermissionDefinition[]>([])
  const [pagination, setPagination] = useState<Awaited<ReturnType<typeof api.listRoles>>['pagination']>({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  })
  const [selectedRole, setSelectedRole] = useState<RoleDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load(nextQuery: RoleListQuery) {
    setLoading(true)

    try {
      const result = await api.listRoles(nextQuery)
      setRoles(result.items)
      setPermissions(result.permissions)
      setPagination(result.pagination)
      setError(null)
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : t('roles.loadFailed'))
    } finally {
      setLoading(false)
    }
  }

  async function refreshAfterMutation(affected: number) {
    const nextQuery =
      query.page > 1 && roles.length <= affected
        ? { ...query, page: query.page - 1 }
        : query

    if (nextQuery.page !== query.page) {
      setQuery(nextQuery)
      return
    }

    await load(nextQuery)
  }

  useEffect(() => {
    void load(query)
  }, [query, t])

  async function saveRole(payload: CreateRoleInput | UpdateRoleInput) {
    try {
      if (selectedRole) {
        await api.updateRole(selectedRole.id, payload as UpdateRoleInput)
        toast.success(t('roles.updated'))
      } else {
        await api.createRole(payload as CreateRoleInput)
        toast.success(t('roles.created'))
      }

      setSelectedRole(null)
      await refreshAfterMutation(1)
    } catch (cause) {
      toast.error(cause instanceof ApiError ? cause.message : t('roles.saveFailed'))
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
      toast.error(cause instanceof ApiError ? cause.message : t('roles.deleteFailed'))
      throw cause
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        eyebrow="Roles"
        title={t('roles.title')}
        description={t('roles.description')}
      />

      {loading && roles.length === 0 ? (
        <div className="grid gap-4 xl:grid-cols-[420px_1fr]">
          <LoadingCard />
          <LoadingCard />
        </div>
      ) : error ? (
        <div className="rounded-[1.8rem] border border-destructive/30 bg-destructive/10 px-5 py-4 text-sm text-destructive">
          {error}
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[420px_1fr]">
          <RoleForm
            disabled={!canWrite}
            permissions={permissions}
            selectedRole={selectedRole}
            onSubmit={saveRole}
          />
          <RoleList
            canWrite={canWrite}
            items={roles}
            loading={loading}
            pagination={pagination}
            query={query}
            onDelete={deleteRole}
            onEdit={setSelectedRole}
            onQueryChange={setQuery}
          />
        </div>
      )}
    </div>
  )
}

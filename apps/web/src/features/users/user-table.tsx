import { useEffect, useState } from 'react'
import type {
  Pagination,
  UserBatchActionInput,
  UserDetail,
  UserListQuery,
} from '@repo/contracts'
import { Checkbox, CheckboxGroup } from '@repo/ui/components/checkbox'
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '@repo/ui/components/menu'
import { Empty, EmptyHeader, EmptyTitle } from '@repo/ui/components/empty'
import { Input } from '@repo/ui/components/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@repo/ui/components/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components/table'
import { MoreHorizontal, Search } from 'lucide-react'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { ListPagination } from '@/components/list-pagination'
import { UserResetPasswordDialog } from '@/features/users/user-reset-password-dialog'
import { formatDateTime } from '@/lib/format'
import { formatRoleReferenceName, useI18n } from '@/lib/i18n'

interface UserTableProps {
  canWrite: boolean
  items: UserDetail[]
  loading: boolean
  onBatchAction: (input: UserBatchActionInput) => Promise<void>
  onDelete: (user: UserDetail) => Promise<void>
  onEdit: (user: UserDetail) => void
  onQueryChange: (query: UserListQuery) => void
  onResetPassword: (
    user: UserDetail,
    nextPassword: string,
    revokeSessions: boolean,
  ) => Promise<void>
  onRevokeSessions: (user: UserDetail) => Promise<void>
  pagination: Pagination
  query: UserListQuery
}

function nextQuery(
  query: UserTableProps['query'],
  patch: Partial<UserListQuery>,
) {
  return {
    ...query,
    ...patch,
  }
}

export function UserTable(props: UserTableProps) {
  const { locale, t } = useI18n()
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [pendingAction, setPendingAction] = useState<string | null>(null)
  const [resetUser, setResetUser] = useState<UserDetail | null>(null)
  const [deleteUser, setDeleteUser] = useState<UserDetail | null>(null)
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false)

  useEffect(() => {
    setSelectedIds([])
  }, [props.items])

  async function runBatchAction(action: UserBatchActionInput['action']) {
    if (selectedIds.length === 0) {
      return
    }

    if (action === 'delete') {
      setBatchDeleteOpen(true)
      return
    }

    setPendingAction(action)

    try {
      await props.onBatchAction({
        action,
        userIds: selectedIds,
      })
      setSelectedIds([])
    } finally {
      setPendingAction(null)
    }
  }

  async function confirmBatchDelete() {
    setPendingAction('delete')

    try {
      await props.onBatchAction({
        action: 'delete',
        userIds: selectedIds,
      })
      setSelectedIds([])
      setBatchDeleteOpen(false)
    } catch {
      return
    } finally {
      setPendingAction(null)
    }
  }

  async function revokeSessions(user: UserDetail) {
    setPendingAction(`revoke:${user.id}`)

    try {
      await props.onRevokeSessions(user)
    } catch {
      return
    } finally {
      setPendingAction(null)
    }
  }

  async function submitResetPassword(
    nextPassword: string,
    revokeSessionsNow: boolean,
  ) {
    if (!resetUser) {
      return
    }

    setPendingAction(`password:${resetUser.id}`)

    try {
      await props.onResetPassword(resetUser, nextPassword, revokeSessionsNow)
      setResetUser(null)
    } catch {
      return
    } finally {
      setPendingAction(null)
    }
  }

  async function confirmDelete() {
    if (!deleteUser) {
      return
    }

    setPendingAction(`delete:${deleteUser.id}`)

    try {
      await props.onDelete(deleteUser)
      setDeleteUser(null)
    } catch {
      return
    } finally {
      setPendingAction(null)
    }
  }

  const statusOptions = [
    { value: 'all' as const, label: t('users.filter.all') },
    { value: 'active' as const, label: t('users.filter.activeOnly') },
    { value: 'disabled' as const, label: t('users.filter.disabledOnly') },
  ]
  const currentPageIds = props.items.map((item) => item.id)
  const selectedCount = selectedIds.length

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label={t('users.filter.search')}
              className="pl-8"
              name="userSearch"
              autoComplete="off"
              placeholder={t('users.filter.search')}
              type="search"
              value={props.query.q}
              onValueChange={(value) =>
                props.onQueryChange(nextQuery(props.query, { page: 1, q: value }))
              }
            />
          </div>
          <Select
            items={statusOptions}
            value={props.query.status}
            onValueChange={(value) =>
              value
                ? props.onQueryChange(
                    nextQuery(props.query, { page: 1, status: value }),
                  )
                : null
            }
          >
            <SelectTrigger aria-label={t('users.filter.status')} />
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {props.canWrite ? (
            <div className="flex items-center gap-3 sm:ml-auto">
              {selectedCount > 0 ? (
                <span className="text-sm text-muted-foreground tabular-nums">
                  {t('users.table.selected', { count: selectedCount })}
                </span>
              ) : null}
              <Menu>
                <MenuTrigger
                  variant="outline"
                  disabled={selectedCount === 0 || pendingAction !== null}
                >
                  {t('users.table.bulkActions')}
                </MenuTrigger>
                <MenuContent>
                  <MenuItem onSelect={() => void runBatchAction('activate')}>
                    {t('users.table.bulkActivate')}
                  </MenuItem>
                  <MenuItem onSelect={() => void runBatchAction('disable')}>
                    {t('users.table.bulkDisable')}
                  </MenuItem>
                  <MenuItem
                    onSelect={() => void runBatchAction('revoke-sessions')}
                  >
                    {t('users.table.bulkRevoke')}
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem
                    destructive
                    onSelect={() => void runBatchAction('delete')}
                  >
                    {t('users.table.bulkDelete')}
                  </MenuItem>
                </MenuContent>
              </Menu>
            </div>
          ) : null}
        </div>

        {props.items.length === 0 ? (
          <Empty className="min-h-48">
            <EmptyHeader>
              <EmptyTitle>{t('users.table.emptyTitle')}</EmptyTitle>
            </EmptyHeader>
          </Empty>
        ) : (
          <CheckboxGroup
            aria-label={t('users.table.selection')}
            value={selectedIds}
            onValueChange={setSelectedIds}
            allValues={currentPageIds}
          >
            <Table aria-busy={props.loading}>
              <TableHeader>
                <TableRow>
                  {props.canWrite ? (
                    <TableHead>
                      <Checkbox aria-label={t('users.table.selectAll')} parent />
                    </TableHead>
                  ) : null}
                  <TableHead>{t('users.table.user')}</TableHead>
                  <TableHead>{t('users.table.roles')}</TableHead>
                  <TableHead>{t('users.table.status')}</TableHead>
                  <TableHead>{t('users.table.lastLogin')}</TableHead>
                  <TableHead>
                    <span className="sr-only">{t('users.table.actions')}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {props.items.map((item) => (
                  <TableRow key={item.id}>
                    {props.canWrite ? (
                      <TableCell>
                        <Checkbox
                          aria-label={t('users.table.selectOne', {
                            name: item.name,
                          })}
                          value={item.id}
                        />
                      </TableCell>
                    ) : null}
                    <TableCell>
                      <div className="flex min-w-0 flex-col">
                        <span className="max-w-56 truncate font-medium">
                          {item.name}
                        </span>
                        <span className="max-w-56 truncate text-muted-foreground">
                          {item.email}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-64 truncate">
                      {item.roles
                        .map((role) => formatRoleReferenceName(locale, role))
                        .join(' / ')}
                    </TableCell>
                    <TableCell
                      className={
                        item.status === 'active' ? undefined : 'text-muted-foreground'
                      }
                    >
                      {t(`users.status.${item.status}` as const)}
                    </TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {formatDateTime(item.lastLoginAt, locale) ??
                        t('common.notLoggedInYet')}
                    </TableCell>
                    <TableCell className="w-10 text-right">
                      {props.canWrite ? (
                        <Menu>
                          <MenuTrigger
                            size="icon-sm"
                            aria-label={t('users.table.openMenu', {
                              name: item.name,
                            })}
                          >
                            <MoreHorizontal aria-hidden="true" />
                          </MenuTrigger>
                          <MenuContent>
                            <MenuItem onSelect={() => props.onEdit(item)}>
                              {t('users.table.edit')}
                            </MenuItem>
                            <MenuItem onSelect={() => setResetUser(item)}>
                              {t('users.table.resetPassword')}
                            </MenuItem>
                            <MenuItem onSelect={() => void revokeSessions(item)}>
                              {t('users.table.revokeSessions')}
                            </MenuItem>
                            <MenuSeparator />
                            <MenuItem
                              destructive
                              onSelect={() => setDeleteUser(item)}
                            >
                              {t('users.table.delete')}
                            </MenuItem>
                          </MenuContent>
                        </Menu>
                      ) : null}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CheckboxGroup>
        )}

        <ListPagination
          page={props.pagination.page}
          totalPages={props.pagination.totalPages}
          onPageChange={(page) => props.onQueryChange(nextQuery(props.query, { page }))}
        />
      </div>

      <UserResetPasswordDialog
        loading={pendingAction === `password:${resetUser?.id ?? ''}`}
        open={Boolean(resetUser)}
        user={resetUser}
        onOpenChange={(open) => {
          if (!open) {
            setResetUser(null)
          }
        }}
        onSubmit={(input) =>
          submitResetPassword(input.nextPassword, input.revokeSessions)
        }
      />

      <ConfirmDialog
        confirmLabel={t('users.confirmDelete.label')}
        description={t('users.confirmDelete.description', {
          name: deleteUser?.name ?? t('common.currentUser'),
        })}
        loading={pendingAction === `delete:${deleteUser?.id ?? ''}`}
        open={Boolean(deleteUser)}
        title={t('users.confirmDelete.title')}
        variant="destructive"
        onConfirm={confirmDelete}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteUser(null)
          }
        }}
      />

      <ConfirmDialog
        confirmLabel={t('users.confirmBulkDelete.label')}
        description={t('users.confirmBulkDelete.description', {
          count: selectedCount,
        })}
        loading={pendingAction === 'delete'}
        open={batchDeleteOpen}
        title={t('users.confirmBulkDelete.title')}
        variant="destructive"
        onConfirm={confirmBatchDelete}
        onOpenChange={setBatchDeleteOpen}
      />
    </>
  )
}

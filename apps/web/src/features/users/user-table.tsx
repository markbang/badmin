import { useEffect, useState } from 'react'
import type {
  Pagination,
  UserBatchActionInput,
  UserDetail,
  UserListQuery,
} from '@repo/contracts'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card'
import { Checkbox } from '@repo/ui/components/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@repo/ui/components/empty'
import {
  Pagination as Pager,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@repo/ui/components/pagination'
import { Input } from '@repo/ui/components/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components/table'
import { MoreHorizontal, Search, Users } from 'lucide-react'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { UserResetPasswordDialog } from '@/features/users/user-reset-password-dialog'
import { formatDateTime } from '@/lib/format'
import { formatRoleReferenceName, useI18n } from '@/lib/i18n'
import { buildPaginationItems } from '@/lib/pagination'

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

  const currentPageIds = props.items.map((item) => item.id)
  const selectedCount = selectedIds.length
  const allSelected =
    currentPageIds.length > 0 && selectedCount === currentPageIds.length

  return (
    <>
      <Card
        data-gsap="reveal"
        className="border-border/70 bg-card shadow-none"
      >
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-2 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <CardTitle className="font-display text-xl">
                {t('users.table.title')}
              </CardTitle>
              <CardDescription className="leading-6">
                {t('users.table.description')}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="tabular-nums">
                {t('users.table.total', { total: props.pagination.total })}
              </span>
              {props.loading ? (
                <span role="status" aria-live="polite">
                  {t('common.refreshing')}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-1 flex-col gap-3 md:flex-row">
              <label className="relative flex-1">
                <span className="sr-only">{t('users.filter.search')}</span>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  className="h-10 rounded-lg bg-background pl-10"
                  name="userSearch"
                  autoComplete="off"
                  placeholder={t('users.filter.search')}
                  type="search"
                  value={props.query.q}
                  onChange={(event) =>
                    props.onQueryChange(
                      nextQuery(props.query, {
                        page: 1,
                        q: event.target.value,
                      }),
                    )
                  }
                />
              </label>

              <Select
                value={props.query.status}
                onValueChange={(value) =>
                  props.onQueryChange(
                    nextQuery(props.query, {
                      page: 1,
                      status: value as UserListQuery['status'],
                    }),
                  )
                }
              >
                <SelectTrigger
                  aria-label={t('users.filter.status')}
                  className="h-10 w-full rounded-lg md:w-44"
                >
                  <SelectValue placeholder={t('users.filter.all')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">{t('users.filter.all')}</SelectItem>
                    <SelectItem value="active">
                      {t('users.filter.activeOnly')}
                    </SelectItem>
                    <SelectItem value="disabled">
                      {t('users.filter.disabledOnly')}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {props.canWrite ? (
              <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-background px-3 py-2">
                <span className="font-mono text-sm text-muted-foreground tabular-nums">
                  {t('users.table.selected', { count: selectedCount })}
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={selectedCount === 0 || pendingAction !== null}
                    >
                      {t('users.table.bulkActions')}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>
                      {t('users.table.bulkManage')}
                    </DropdownMenuLabel>
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        onSelect={() => void runBatchAction('activate')}
                      >
                        {t('users.table.bulkActivate')}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => void runBatchAction('disable')}
                      >
                        {t('users.table.bulkDisable')}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => void runBatchAction('revoke-sessions')}
                      >
                        {t('users.table.bulkRevoke')}
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onSelect={() => void runBatchAction('delete')}
                    >
                      {t('users.table.bulkDelete')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : null}
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {props.items.length === 0 ? (
            <Empty className="min-h-[260px] rounded-xl border-border bg-background">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Users aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>{t('users.table.emptyTitle')}</EmptyTitle>
                <EmptyDescription>
                  {t('users.table.emptyDescription')}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    {props.canWrite ? (
                      <TableHead className="w-12">
                        <Checkbox
                          aria-label={t('users.table.selectAll')}
                          checked={
                            allSelected
                              ? true
                              : selectedCount > 0
                                ? 'indeterminate'
                                : false
                          }
                          onCheckedChange={(checked) =>
                            setSelectedIds(checked ? currentPageIds : [])
                          }
                        />
                      </TableHead>
                    ) : null}
                    <TableHead className="min-w-52">
                      {t('users.table.user')}
                    </TableHead>
                    <TableHead className="min-w-48">
                      {t('users.table.roles')}
                    </TableHead>
                    <TableHead>{t('users.table.status')}</TableHead>
                    <TableHead className="min-w-40">
                      {t('users.table.lastLogin')}
                    </TableHead>
                    <TableHead className="text-right">
                      {t('users.table.actions')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {props.items.map((item) => (
                    <TableRow data-gsap="row" key={item.id}>
                      {props.canWrite ? (
                        <TableCell>
                          <Checkbox
                            aria-label={t('users.table.selectOne', {
                              name: item.name,
                            })}
                            checked={selectedIds.includes(item.id)}
                            onCheckedChange={(checked) =>
                              setSelectedIds((current) =>
                                checked
                                  ? current.includes(item.id)
                                    ? current
                                    : [...current, item.id]
                                  : current.filter(
                                      (value) => value !== item.id,
                                    ),
                              )
                            }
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
                      <TableCell>
                        <Badge
                          variant={
                            item.status === 'active' ? 'secondary' : 'outline'
                          }
                        >
                          {t(`users.status.${item.status}` as const)}
                        </Badge>
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatDateTime(item.lastLoginAt, locale) ??
                          t('common.notLoggedInYet')}
                      </TableCell>
                      <TableCell className="text-right">
                        {props.canWrite ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                type="button"
                                size="icon-sm"
                                variant="ghost"
                                aria-label={t('users.table.openMenu')}
                              >
                                <MoreHorizontal aria-hidden="true" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>{item.name}</DropdownMenuLabel>
                              <DropdownMenuGroup>
                                <DropdownMenuItem
                                  onSelect={() => props.onEdit(item)}
                                >
                                  {t('users.table.edit')}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={() => setResetUser(item)}
                                >
                                  {t('users.table.resetPassword')}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={() => void revokeSessions(item)}
                                >
                                  {t('users.table.revokeSessions')}
                                </DropdownMenuItem>
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onSelect={() => setDeleteUser(item)}
                              >
                                {t('users.table.delete')}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            {t('common.readOnly')}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="flex flex-col gap-3 border-t border-border/70 pt-4 md:flex-row md:items-center md:justify-between">
                <p className="text-sm text-muted-foreground tabular-nums">
                  {t('common.pagination', {
                    page: props.pagination.page,
                    pageSize: props.pagination.pageSize,
                    totalPages: props.pagination.totalPages,
                  })}
                </p>

                <Pager
                  aria-label={t('common.pagination.label')}
                  className="mx-0 w-auto justify-end"
                >
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        aria-label={t('common.pagination.previousAria')}
                        disabled={props.pagination.page === 1}
                        onClick={() =>
                          props.onQueryChange(
                            nextQuery(props.query, {
                              page: Math.max(1, props.pagination.page - 1),
                            }),
                          )
                        }
                      >
                        {t('common.pagination.previous')}
                      </PaginationPrevious>
                    </PaginationItem>

                    {buildPaginationItems(
                      props.pagination.page,
                      props.pagination.totalPages,
                    ).map((value, index) => (
                      <PaginationItem key={`${value}-${index}`}>
                        {value === 'ellipsis' ? (
                          <PaginationEllipsis>
                            {t('common.pagination.more')}
                          </PaginationEllipsis>
                        ) : (
                          <PaginationLink
                            aria-label={t(
                              value === props.pagination.page
                                ? 'common.pagination.currentPage'
                                : 'common.pagination.page',
                              { page: value },
                            )}
                            isActive={value === props.pagination.page}
                            onClick={() =>
                              props.onQueryChange(
                                nextQuery(props.query, { page: value }),
                              )
                            }
                          >
                            {value}
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    ))}

                    <PaginationItem>
                      <PaginationNext
                        aria-label={t('common.pagination.nextAria')}
                        disabled={
                          props.pagination.page === props.pagination.totalPages
                        }
                        onClick={() =>
                          props.onQueryChange(
                            nextQuery(props.query, {
                              page: Math.min(
                                props.pagination.totalPages,
                                props.pagination.page + 1,
                              ),
                            }),
                          )
                        }
                      >
                        {t('common.pagination.next')}
                      </PaginationNext>
                    </PaginationItem>
                  </PaginationContent>
                </Pager>
              </div>
            </>
          )}
        </CardContent>
      </Card>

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

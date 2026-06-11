import { useState } from 'react'
import type { Pagination, RoleDetail, RoleListQuery } from '@repo/contracts'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card'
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
import { MoreHorizontal, Search, ShieldCheck } from 'lucide-react'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { formatDateTime } from '@/lib/format'
import { formatRoleDescription, formatRoleName, useI18n } from '@/lib/i18n'
import { buildPaginationItems } from '@/lib/pagination'

interface RoleListProps {
  canWrite: boolean
  items: RoleDetail[]
  loading: boolean
  onDelete: (role: RoleDetail) => Promise<void>
  onEdit: (role: RoleDetail) => void
  onQueryChange: (query: RoleListQuery) => void
  pagination: Pagination
  query: RoleListQuery
}

function nextQuery(
  query: RoleListProps['query'],
  patch: Partial<RoleListQuery>,
) {
  return {
    ...query,
    ...patch,
  }
}

export function RoleList(props: RoleListProps) {
  const { locale, t } = useI18n()
  const [deleteRole, setDeleteRole] = useState<RoleDetail | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function confirmDelete() {
    if (!deleteRole) {
      return
    }

    setDeleting(true)

    try {
      await props.onDelete(deleteRole)
      setDeleteRole(null)
    } catch {
      return
    } finally {
      setDeleting(false)
    }
  }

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
                {t('roles.list.title')}
              </CardTitle>
              <CardDescription className="leading-6">
                {t('roles.list.description')}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="tabular-nums">
                {t('roles.list.total', { total: props.pagination.total })}
              </span>
              {props.loading ? (
                <span role="status" aria-live="polite">
                  {t('common.refreshing')}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">{t('roles.list.search')}</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                className="h-10 rounded-lg bg-background pl-10"
                name="roleSearch"
                autoComplete="off"
                placeholder={t('roles.list.search')}
                type="search"
                value={props.query.q}
                onChange={(event) =>
                  props.onQueryChange(
                    nextQuery(props.query, { page: 1, q: event.target.value }),
                  )
                }
              />
            </label>

            <Select
              value={props.query.type}
              onValueChange={(value) =>
                props.onQueryChange(
                  nextQuery(props.query, {
                    page: 1,
                    type: value as RoleListQuery['type'],
                  }),
                )
              }
            >
              <SelectTrigger
                aria-label={t('roles.list.typeFilter')}
                className="h-10 w-full rounded-lg md:w-44"
              >
                <SelectValue placeholder={t('roles.list.filterAll')} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">
                    {t('roles.list.filterAll')}
                  </SelectItem>
                  <SelectItem value="system">
                    {t('roles.list.filterSystem')}
                  </SelectItem>
                  <SelectItem value="custom">
                    {t('roles.list.filterCustom')}
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {props.items.length === 0 ? (
            <Empty className="min-h-[260px] rounded-xl border-border bg-background">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ShieldCheck aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>{t('roles.list.emptyTitle')}</EmptyTitle>
                <EmptyDescription>
                  {t('roles.list.emptyDescription')}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-64">
                      {t('roles.list.role')}
                    </TableHead>
                    <TableHead className="tabular-nums">
                      {t('roles.list.permissionCount')}
                    </TableHead>
                    <TableHead className="tabular-nums">
                      {t('roles.list.memberCount')}
                    </TableHead>
                    <TableHead className="min-w-40">
                      {t('roles.list.createdAt')}
                    </TableHead>
                    <TableHead>{t('roles.list.type')}</TableHead>
                    <TableHead className="text-right">
                      {t('roles.list.actions')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {props.items.map((item) => (
                    <TableRow data-gsap="row" key={item.id}>
                      <TableCell>
                        <div className="flex min-w-0 flex-col">
                          <span className="max-w-64 truncate font-medium">
                            {formatRoleName(locale, item)}
                          </span>
                          <span className="max-w-64 truncate font-mono text-xs text-muted-foreground">
                            {item.slug}
                          </span>
                          <span className="max-w-64 truncate text-muted-foreground">
                            {formatRoleDescription(locale, item)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {item.permissions.length}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {item.memberCount}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatDateTime(item.createdAt, locale) ??
                          t('common.notRecorded')}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={item.isSystem ? 'secondary' : 'outline'}
                        >
                          {item.isSystem
                            ? t('roles.list.system')
                            : t('roles.list.custom')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {props.canWrite ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                type="button"
                                size="icon-sm"
                                variant="ghost"
                                aria-label={t('roles.list.openMenu')}
                              >
                                <MoreHorizontal aria-hidden="true" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>
                                {formatRoleName(locale, item)}
                              </DropdownMenuLabel>
                              <DropdownMenuGroup>
                                <DropdownMenuItem
                                  onSelect={() => props.onEdit(item)}
                                >
                                  {t('roles.list.edit')}
                                </DropdownMenuItem>
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                disabled={item.isSystem || item.memberCount > 0}
                                className="text-destructive focus:text-destructive"
                                onSelect={() => setDeleteRole(item)}
                              >
                                {item.isSystem
                                  ? t('roles.list.deleteSystemDisabled')
                                  : item.memberCount > 0
                                    ? t('roles.list.deleteMembersDisabled')
                                    : t('roles.list.delete')}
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

      <ConfirmDialog
        confirmLabel={t('roles.confirmDelete.label')}
        description={t('roles.confirmDelete.description', {
          name: deleteRole
            ? formatRoleName(locale, deleteRole)
            : t('roles.list.role'),
        })}
        loading={deleting}
        open={Boolean(deleteRole)}
        title={t('roles.confirmDelete.title')}
        variant="destructive"
        onConfirm={confirmDelete}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteRole(null)
          }
        }}
      />
    </>
  )
}

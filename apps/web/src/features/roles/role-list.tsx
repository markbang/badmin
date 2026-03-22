import { useState } from 'react'
import type { Pagination, RoleDetail, RoleListQuery } from '@repo/contracts'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@repo/ui/components/empty'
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
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@repo/ui/components/table'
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
      <Card className="border-border/70 bg-card/84 shadow-panel backdrop-blur">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-2 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <CardTitle className="font-display text-3xl tracking-[-0.04em]">
                {t('roles.list.title')}
              </CardTitle>
              <CardDescription className="leading-6">
                {t('roles.list.description')}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{t('roles.list.total', { total: props.pagination.total })}</span>
              {props.loading ? <span>{t('common.refreshing')}</span> : null}
            </div>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="h-10 rounded-[1rem] bg-background/70 pl-10"
                placeholder={t('roles.list.search')}
                value={props.query.q}
                onChange={(event) =>
                  props.onQueryChange(nextQuery(props.query, { page: 1, q: event.target.value }))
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
              <SelectTrigger className="h-10 w-full rounded-[1rem] md:w-44">
                <SelectValue placeholder={t('roles.list.filterAll')} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">{t('roles.list.filterAll')}</SelectItem>
                  <SelectItem value="system">{t('roles.list.filterSystem')}</SelectItem>
                  <SelectItem value="custom">{t('roles.list.filterCustom')}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {props.items.length === 0 ? (
            <Empty className="min-h-[260px] rounded-[1.6rem] border-border bg-background/70">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ShieldCheck />
                </EmptyMedia>
                <EmptyTitle>{t('roles.list.emptyTitle')}</EmptyTitle>
                <EmptyDescription>{t('roles.list.emptyDescription')}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('roles.list.role')}</TableHead>
                    <TableHead>{t('roles.list.permissionCount')}</TableHead>
                    <TableHead>{t('roles.list.memberCount')}</TableHead>
                    <TableHead>{t('roles.list.createdAt')}</TableHead>
                    <TableHead>{t('roles.list.type')}</TableHead>
                    <TableHead className="text-right">{t('roles.list.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {props.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex min-w-0 flex-col">
                          <span className="font-medium">{formatRoleName(locale, item)}</span>
                          <span className="truncate text-muted-foreground">
                            {item.slug} · {formatRoleDescription(locale, item)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{item.permissions.length}</TableCell>
                      <TableCell>{item.memberCount}</TableCell>
                      <TableCell>{formatDateTime(item.createdAt, locale) ?? t('common.notRecorded')}</TableCell>
                      <TableCell>
                        <Badge variant={item.isSystem ? 'secondary' : 'outline'}>
                          {item.isSystem ? t('roles.list.system') : t('roles.list.custom')}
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
                                <MoreHorizontal />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>{formatRoleName(locale, item)}</DropdownMenuLabel>
                              <DropdownMenuGroup>
                                <DropdownMenuItem onSelect={() => props.onEdit(item)}>
                                  {t('roles.list.edit')}
                                </DropdownMenuItem>
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                disabled={item.isSystem || item.memberCount > 0}
                                className="text-destructive focus:text-destructive"
                                onSelect={() => setDeleteRole(item)}
                              >
                                {t('roles.list.delete')}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <span className="text-sm text-muted-foreground">{t('common.readOnly')}</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="flex flex-col gap-3 border-t border-border/70 pt-4 md:flex-row md:items-center md:justify-between">
                <p className="text-sm text-muted-foreground">
                  {t('common.pagination', {
                    page: props.pagination.page,
                    pageSize: props.pagination.pageSize,
                    totalPages: props.pagination.totalPages,
                  })}
                </p>

                <Pager className="mx-0 w-auto justify-end">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        disabled={props.pagination.page === 1}
                        onClick={() =>
                          props.onQueryChange(
                            nextQuery(props.query, { page: Math.max(1, props.pagination.page - 1) }),
                          )
                        }
                      />
                    </PaginationItem>

                    {buildPaginationItems(props.pagination.page, props.pagination.totalPages).map(
                      (value, index) => (
                        <PaginationItem key={`${value}-${index}`}>
                          {value === 'ellipsis' ? (
                            <PaginationEllipsis />
                          ) : (
                            <PaginationLink
                              isActive={value === props.pagination.page}
                              onClick={() => props.onQueryChange(nextQuery(props.query, { page: value }))}
                            >
                              {value}
                            </PaginationLink>
                          )}
                        </PaginationItem>
                      ),
                    )}

                    <PaginationItem>
                      <PaginationNext
                        disabled={props.pagination.page === props.pagination.totalPages}
                        onClick={() =>
                          props.onQueryChange(
                            nextQuery(props.query, {
                              page: Math.min(props.pagination.totalPages, props.pagination.page + 1),
                            }),
                          )
                        }
                      />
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
          name: deleteRole ? formatRoleName(locale, deleteRole) : t('roles.list.role'),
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

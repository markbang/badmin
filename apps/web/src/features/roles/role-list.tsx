import { useState } from 'react'
import type { Pagination, RoleDetail, RoleListQuery } from '@repo/contracts'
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
import { formatDateTime } from '@/lib/format'
import { formatRoleName, useI18n } from '@/lib/i18n'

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

  const typeOptions = [
    { value: 'all' as const, label: t('roles.list.filterAll') },
    { value: 'system' as const, label: t('roles.list.filterSystem') },
    { value: 'custom' as const, label: t('roles.list.filterCustom') },
  ]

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
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label={t('roles.list.search')}
              className="pl-8"
              name="roleSearch"
              autoComplete="off"
              placeholder={t('roles.list.search')}
              type="search"
              value={props.query.q}
              onValueChange={(value) =>
                props.onQueryChange(nextQuery(props.query, { page: 1, q: value }))
              }
            />
          </div>
          <Select
            items={typeOptions}
            value={props.query.type}
            onValueChange={(value) =>
              value
                ? props.onQueryChange(
                    nextQuery(props.query, { page: 1, type: value }),
                  )
                : null
            }
          >
            <SelectTrigger aria-label={t('roles.list.typeFilter')} />
            <SelectContent>
              {typeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {props.items.length === 0 ? (
          <Empty className="min-h-48">
            <EmptyHeader>
              <EmptyTitle>{t('roles.list.emptyTitle')}</EmptyTitle>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table aria-busy={props.loading}>
            <TableHeader>
              <TableRow>
                <TableHead>{t('roles.list.role')}</TableHead>
                <TableHead>{t('roles.list.permissionCount')}</TableHead>
                <TableHead>{t('roles.list.memberCount')}</TableHead>
                <TableHead>{t('roles.list.createdAt')}</TableHead>
                <TableHead>{t('roles.list.type')}</TableHead>
                <TableHead>
                  <span className="sr-only">{t('roles.list.actions')}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {props.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex min-w-0 flex-col">
                      <span className="max-w-64 truncate font-medium">
                        {formatRoleName(locale, item)}
                      </span>
                      <span className="max-w-64 truncate font-mono text-xs text-muted-foreground">
                        {item.slug}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {item.permissions.length}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {item.memberCount}
                  </TableCell>
                  <TableCell className="text-muted-foreground tabular-nums">
                    {formatDateTime(item.createdAt, locale) ??
                      t('common.notRecorded')}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {item.isSystem
                      ? t('roles.list.system')
                      : t('roles.list.custom')}
                  </TableCell>
                  <TableCell className="w-10 text-right">
                    {props.canWrite ? (
                        <Menu>
                          <MenuTrigger
                            size="icon-sm"
                            aria-label={t('roles.list.openMenu', {
                              name: formatRoleName(locale, item),
                            })}
                          >
                            <MoreHorizontal aria-hidden="true" />
                          </MenuTrigger>
                          <MenuContent>
                            <MenuItem onSelect={() => props.onEdit(item)}>
                              {t('roles.list.edit')}
                            </MenuItem>
                            <MenuSeparator />
                            <MenuItem
                              destructive
                              disabled={item.isSystem || item.memberCount > 0}
                              onSelect={() => setDeleteRole(item)}
                            >
                              {item.isSystem
                                ? t('roles.list.deleteSystemDisabled')
                                : item.memberCount > 0
                                  ? t('roles.list.deleteMembersDisabled')
                                  : t('roles.list.delete')}
                            </MenuItem>
                          </MenuContent>
                        </Menu>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <ListPagination
          page={props.pagination.page}
          totalPages={props.pagination.totalPages}
          onPageChange={(page) => props.onQueryChange(nextQuery(props.query, { page }))}
        />
      </div>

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

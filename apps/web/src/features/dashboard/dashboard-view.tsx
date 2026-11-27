import { useEffect, useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components/table'
import type { DashboardResponse } from '@repo/contracts'
import { LoadingState } from '@/components/loading-state'
import { PageHeading } from '@/components/page-heading'
import { ApiError, api } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { useI18n } from '@/lib/i18n'

export function DashboardView() {
  const { locale, t } = useI18n()
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void api
      .getDashboardSummary()
      .then(setData)
      .catch((cause) =>
        setError(
          cause instanceof ApiError ? cause.message : t('dashboard.loadFailed'),
        ),
      )
  }, [t])

  return (
    <div className="flex flex-col gap-10">
      <PageHeading title={t('dashboard.title')} />

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : !data ? (
        <LoadingState />
      ) : (
        <>
          <dl className="grid border-y border-border sm:grid-cols-3">
            {data.metrics.map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-1 border-border py-5 not-first:border-t sm:px-6 sm:first:pl-0 sm:not-first:border-t-0 sm:not-first:border-l"
              >
                <dt className="text-sm text-muted-foreground">{item.label}</dt>
                <dd className="text-3xl font-semibold tracking-tight tabular-nums">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium">
              {t('dashboard.recentUsers')}
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('dashboard.table.user')}</TableHead>
                  <TableHead>{t('dashboard.table.roles')}</TableHead>
                  <TableHead>{t('dashboard.table.lastLogin')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentUsers.map((item) => (
                  <TableRow key={item.id}>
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
                      {item.roleNames.join(' / ') || t('common.notAssigned')}
                    </TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {formatDateTime(item.lastLoginAt, locale) ??
                        t('common.notLoggedInYet')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        </>
      )}
    </div>
  )
}

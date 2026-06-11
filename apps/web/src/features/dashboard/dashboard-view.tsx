import { useEffect, useState } from 'react'
import { Clock3, Sparkles } from 'lucide-react'
import { Badge } from '@repo/ui/components/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@repo/ui/components/empty'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components/table'
import type { DashboardResponse } from '@repo/contracts'
import { LoadingCard } from '@/components/loading-card'
import { MetricCard } from '@/components/metric-card'
import { PageHeading } from '@/components/page-heading'
import { ApiError, api } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { useI18n } from '@/lib/i18n'

export function DashboardView() {
  const { locale, t } = useI18n()
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void api
      .getDashboardSummary()
      .then(setData)
      .catch((cause) =>
        setError(
          cause instanceof ApiError ? cause.message : t('dashboard.loadFailed'),
        ),
      )
      .finally(() => setLoading(false))
  }, [t])

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        title={t('dashboard.title')}
        description={t('dashboard.description')}
      />

      {loading ? (
        <div className="grid gap-4 xl:grid-cols-[repeat(3,minmax(0,1fr))]">
          <LoadingCard />
          <LoadingCard />
          <LoadingCard />
        </div>
      ) : error ? (
        <Empty
          data-gsap="reveal"
          className="min-h-[320px] rounded-xl border-border bg-background"
        >
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Sparkles aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>{t('dashboard.unavailable')}</EmptyTitle>
            <EmptyDescription>{error}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="grid gap-4 xl:grid-cols-[repeat(3,minmax(0,1fr))]">
            {data?.metrics.map((item) => (
              <MetricCard key={item.label} {...item} />
            ))}
          </div>

          <Card
            data-gsap="reveal"
            className="border-border/70 bg-card shadow-none"
          >
            <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="font-display text-xl">
                  {t('dashboard.recentUsers')}
                </CardTitle>
                <CardDescription className="mt-2 leading-6">
                  {t('dashboard.recentUsersDescription')}
                </CardDescription>
              </div>
              <Badge
                variant="secondary"
                className="w-fit rounded-full px-3 py-1"
              >
                <Clock3 aria-hidden="true" className="size-3.5" />
                {t('dashboard.recentCount')}
              </Badge>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-52">
                      {t('dashboard.table.user')}
                    </TableHead>
                    <TableHead className="min-w-48">
                      {t('dashboard.table.roles')}
                    </TableHead>
                    <TableHead className="min-w-40">
                      {t('dashboard.table.lastLogin')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.recentUsers.map((item) => (
                    <TableRow data-gsap="row" key={item.id}>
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
                      <TableCell className="tabular-nums">
                        {formatDateTime(item.lastLoginAt, locale) ??
                          t('common.notLoggedInYet')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

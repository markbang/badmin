import { useEffect, useState } from 'react'
import { Clock3, Sparkles } from 'lucide-react'
import { Badge } from '@repo/ui/components/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@repo/ui/components/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@repo/ui/components/table'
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
        setError(cause instanceof ApiError ? cause.message : t('dashboard.loadFailed')),
      )
      .finally(() => setLoading(false))
  }, [t])

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        eyebrow="Overview"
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
        <Empty className="min-h-[320px] rounded-[2rem] border-border bg-background/70">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Sparkles />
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

          <Card className="border-border/70 bg-card/84 shadow-panel backdrop-blur">
            <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="font-display text-3xl tracking-[-0.04em]">
                  {t('dashboard.recentUsers')}
                </CardTitle>
                <CardDescription className="mt-2 leading-6">
                  {t('dashboard.recentUsersDescription')}
                </CardDescription>
              </div>
              <Badge variant="secondary" className="w-fit rounded-full px-3 py-1">
                <Clock3 className="size-3.5" />
                {t('dashboard.recentCount')}
              </Badge>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('dashboard.table.user')}</TableHead>
                    <TableHead>{t('dashboard.table.roles')}</TableHead>
                    <TableHead>{t('dashboard.table.lastLogin')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.recentUsers.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{item.name}</span>
                          <span className="text-muted-foreground">{item.email}</span>
                        </div>
                      </TableCell>
                      <TableCell>{item.roleNames.join(' / ') || t('common.notAssigned')}</TableCell>
                      <TableCell>
                        {formatDateTime(item.lastLoginAt, locale) ?? t('common.notLoggedInYet')}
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

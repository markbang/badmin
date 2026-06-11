import { Card, CardContent, CardHeader } from '@repo/ui/components/card'
import { Skeleton } from '@repo/ui/components/skeleton'

export function LoadingCard() {
  return (
    <Card
      data-gsap="reveal"
      className="border-border/70 bg-card shadow-none"
    >
      <CardHeader className="gap-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent className="grid gap-3">
        <Skeleton className="h-18 w-full" />
        <Skeleton className="h-18 w-full" />
        <Skeleton className="h-18 w-full" />
      </CardContent>
    </Card>
  )
}

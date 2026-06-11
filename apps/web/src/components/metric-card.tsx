import { Card, CardContent } from '@repo/ui/components/card'

interface MetricCardProps {
  label: string
  value: number
  trend: string
}

export function MetricCard(props: MetricCardProps) {
  return (
    <Card
      data-gsap="reveal"
      className="metric-card border-border/60 bg-card shadow-panel"
    >
      <CardContent className="flex min-h-32 flex-col justify-between gap-5 p-5">
        <div className="flex items-start justify-between gap-4 text-xs uppercase tracking-[0.12em] text-muted-foreground">
          <span>{props.label}</span>
          <span className="rounded-full border border-border/70 bg-background/70 px-2.5 py-1 font-mono normal-case text-foreground">
            {props.trend}
          </span>
        </div>
        <div className="font-display text-4xl leading-none text-foreground tabular-nums">
          {props.value}
        </div>
      </CardContent>
    </Card>
  )
}

import { Card, CardContent } from '@repo/ui/components/card'

interface MetricCardProps {
  label: string
  value: number
  trend: string
}

export function MetricCard(props: MetricCardProps) {
  return (
    <Card className="border-border/60 bg-card/80 shadow-panel backdrop-blur">
      <CardContent className="flex flex-col gap-6 p-6">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.24em] text-muted-foreground">
          <span>{props.label}</span>
          <span>{props.trend}</span>
        </div>
        <div className="font-display text-5xl leading-none tracking-[-0.06em] text-foreground">
          {props.value}
        </div>
      </CardContent>
    </Card>
  )
}

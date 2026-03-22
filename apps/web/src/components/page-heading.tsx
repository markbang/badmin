import { Badge } from '@repo/ui/components/badge'

interface PageHeadingProps {
  eyebrow: string
  title: string
  description: string
}

export function PageHeading(props: PageHeadingProps) {
  return (
    <header className="flex flex-col gap-3">
      <Badge variant="outline" className="w-fit rounded-full px-3 py-1">
        {props.eyebrow}
      </Badge>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-4xl leading-none tracking-[-0.04em] text-foreground sm:text-5xl">
          {props.title}
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          {props.description}
        </p>
      </div>
    </header>
  )
}

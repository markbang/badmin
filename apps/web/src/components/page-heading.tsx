interface PageHeadingProps {
  eyebrow?: string
  title: string
  description: string
}

export function PageHeading(props: PageHeadingProps) {
  return (
    <header data-gsap="reveal" className="flex flex-col gap-3">
      {props.eyebrow ? (
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
          {props.eyebrow}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-2xl leading-tight text-foreground sm:text-3xl">
          {props.title}
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          {props.description}
        </p>
      </div>
    </header>
  )
}

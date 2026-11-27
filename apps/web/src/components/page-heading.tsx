export function PageHeading(props: {
  title: string
  actions?: React.ReactNode
}) {
  return (
    <header className="flex min-h-8 items-center justify-between gap-4">
      <h1 className="text-xl font-semibold tracking-tight">{props.title}</h1>
      {props.actions}
    </header>
  )
}

import Link from 'next/link';

const items = [
  ['Overview', '/docs', 'What badmin includes, how it is organized, and how to run it.'],
  ['Architecture', '/docs/architecture', 'Frontend and backend layers, shared contracts, RBAC, and i18n.'],
  ['Authentication and RBAC', '/docs/auth-rbac', 'Roles, permissions, sessions, and route protection.'],
] as const;

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-14">
      <section className="max-w-3xl">
        <p className="text-sm font-medium text-fd-muted-foreground">Fumadocs</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-fd-foreground sm:text-5xl">
          badmin docs
        </h1>
        <p className="mt-4 text-lg leading-8 text-fd-muted-foreground">
          Setup, architecture, RBAC, i18n, and how to extend the template.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="rounded-full bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground" href="/docs">
            Read the docs
          </Link>
          <Link className="rounded-full border border-fd-border px-5 py-2.5 text-sm font-medium text-fd-foreground" href="/docs/getting-started">
            Getting started
          </Link>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {items.map(([title, href, description]) => (
          <Link
            key={href}
            href={href}
            className="rounded-2xl border border-fd-border bg-fd-card/80 p-5 transition-colors hover:bg-fd-accent/40"
          >
            <h2 className="text-lg font-semibold text-fd-foreground">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-fd-muted-foreground">{description}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}

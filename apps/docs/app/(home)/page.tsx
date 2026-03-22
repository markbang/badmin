import Link from 'next/link';

const items = [
  ['开始使用', '/docs', '快速了解 badmin 的结构、启动方式和默认能力。'],
  ['架构总览', '/docs/architecture', '查看前后端分层、共享契约、RBAC 和 i18n 的落点。'],
  ['鉴权与 RBAC', '/docs/auth-rbac', '对照角色、权限点、Session 与路由保护设计。'],
] as const;

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-14">
      <section className="max-w-3xl">
        <p className="text-sm font-medium text-fd-muted-foreground">Fumadocs</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-fd-foreground sm:text-5xl">
          badmin 文档站
        </h1>
        <p className="mt-4 text-lg leading-8 text-fd-muted-foreground">
          这里承载 badmin 的正式文档，覆盖快速启动、架构设计、RBAC、国际化和扩展方式。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="rounded-full bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground" href="/docs">
            打开文档
          </Link>
          <Link className="rounded-full border border-fd-border px-5 py-2.5 text-sm font-medium text-fd-foreground" href="/docs/getting-started">
            快速开始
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

import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BookOpen, Braces, Clock3, Command, ListFilter, ShieldCheck } from 'lucide-react'

const guideCards = [
  {
    href: '/commands',
    eyebrow: 'REFERENCE',
    title: 'Command directory',
    description: 'Search the published command list, review usage and aliases, and check permission notes.',
    icon: Command,
  },
  {
    href: '/embeds',
    eyebrow: 'BUILDER',
    title: 'Embed builder',
    description: 'Compose a Discord embed, preview it as you edit, and copy its JSON payload.',
    icon: Braces,
  },
  {
    href: '/updates',
    eyebrow: 'RELEASE NOTES',
    title: 'What’s new',
    description: 'Catch up on recent changes and improvements to Seiku.',
    icon: Clock3,
  },
]

export function DocsOverview({
  prefix,
  commandCount,
  categoryCounts,
}: {
  prefix: string
  commandCount: number
  categoryCounts: { name: string; count: number }[]
}) {
  const featuredCategories = categoryCounts.slice(0, 6)

  return (
    <main className="relative min-h-[70vh]">
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
        <aside className="hidden lg:block">
          <nav aria-label="Documentation" className="sticky top-24 flex flex-col gap-7">
            <div className="flex flex-col gap-2">
              <p className="px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">GETTING STARTED</p>
              <Link href="/docs" aria-current="page" className="rounded-xl bg-primary/10 px-3 py-2.5 text-sm font-medium text-primary">
                Introduction
              </Link>
              <Link href="/commands" className="rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground">
                Commands
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              <p className="px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">TOOLS</p>
              <Link href="/embeds" className="rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground">
                Embed builder
              </Link>
              <Link href="/updates" className="rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground">
                Updates
              </Link>
            </div>
          </nav>
        </aside>

        <article className="flex min-w-0 flex-col gap-10">
          <header className="flex max-w-3xl flex-col gap-5">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
              <BookOpen className="size-3.5" aria-hidden />
              Seiku documentation
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Welcome to Seiku.</h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty sm:text-lg">
              Find the command reference, tools, and updates you need to get more from your Discord server.
            </p>
          </header>

          <aside aria-label="Command prefix guide" className="flex flex-col gap-4 rounded-2xl border border-border bg-card/45 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-primary">
                <ShieldCheck className="size-4" aria-hidden />
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="text-sm font-semibold">Start with the command prefix</h2>
                <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                  In Discord, use the configured prefix before a command. The directory lists current usage and permission notes.
                </p>
              </div>
            </div>
            <code className="w-fit rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-primary" aria-label={`Current command prefix: ${prefix}`}>
              {prefix}
            </code>
          </aside>

          <section aria-labelledby="guide-heading" className="flex flex-col gap-4">
            <div className="flex items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">EXPLORE</p>
                <h2 id="guide-heading" className="text-xl font-semibold tracking-tight">Guides & tools</h2>
              </div>
              <span className="hidden items-center gap-2 text-xs text-muted-foreground sm:inline-flex">
                <ListFilter className="size-3.5" aria-hidden />
                {commandCount} commands available
              </span>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {guideCards.map(({ href, eyebrow, title, description, icon: Icon }) => (
                <Link key={href} href={href} className="group flex min-h-52 flex-col justify-between gap-7 rounded-2xl border border-border bg-card/35 p-5 transition-colors hover:border-primary/35 hover:bg-card/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <div className="flex flex-col gap-4">
                    <Icon className="size-5 text-primary" aria-hidden />
                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>
                      <h3 className="text-base font-semibold tracking-tight">{title}</h3>
                      <p className="text-sm leading-6 text-muted-foreground">{description}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                    Open {title.toLowerCase()}
                    <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section aria-labelledby="categories-heading" className="flex flex-col gap-4 border-t border-border pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">COMMAND REFERENCE</p>
                <h2 id="categories-heading" className="text-xl font-semibold tracking-tight">Browse by category</h2>
              </div>
              <Link href="/commands" className="inline-flex items-center gap-2 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                View all {categoryCounts.length} categories
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {featuredCategories.map(({ name, count }) => (
                <Link
                  key={name}
                  href={`/commands?category=${encodeURIComponent(name)}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background/45 px-4 py-3.5 transition-colors hover:border-primary/35 hover:bg-card/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="min-w-0 truncate text-sm font-medium">{name}</span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{count}</span>
                </Link>
              ))}
            </div>
          </section>
        </article>
      </div>
    </main>
  )
}

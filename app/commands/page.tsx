import type { Metadata } from 'next'
import { connection } from 'next/server'
import { BookOpen, Terminal } from 'lucide-react'
import { Navbar } from '@/components/site/navbar'
import { Footer } from '@/components/site/footer'
import { CommandBrowser } from '@/components/commands/command-browser'
import { getCommands, getPublicSettings } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Command documentation',
  description: 'Search Seiku commands and explore their definitions, syntax, aliases, and required permissions.',
}

export default async function CommandsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>
}) {
  await connection()
  const [settings, commands, params] = await Promise.all([getPublicSettings(), getCommands(), searchParams])
  const requestedCategory = Array.isArray(params.category) ? params.category[0] : params.category
  const initialCategory = commands.some((command) => command.category === requestedCategory) ? requestedCategory! : 'All'
  const categoryCount = new Set(commands.map((command) => command.category)).size

  return (
    <>
      <Navbar settings={settings} />
      <main className="relative">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16">
          <header className="grid gap-6 rounded-3xl border border-border bg-card/35 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center lg:p-10">
            <div className="flex max-w-2xl flex-col gap-4">
              <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
                <BookOpen className="size-3.5" aria-hidden />
                Seiku documentation
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Commands, with the context you need.</h1>
              <p className="max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Browse by feature, search names and aliases, then open any entry for its definition, usage, and permission notes.
              </p>
              <p className="text-sm text-muted-foreground">
                <span className="font-mono font-medium text-foreground">{commands.length}</span> published commands across{' '}
                <span className="font-mono font-medium text-foreground">{categoryCount}</span> categories.
              </p>
            </div>

            <section aria-label="Command quick start" className="flex flex-col gap-4 rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="text-sm font-semibold">Your command prefix</h2>
                  <p className="text-xs leading-5 text-muted-foreground">Start each command with this in Discord.</p>
                </div>
                <code className="rounded-lg border border-border bg-card px-3 py-1.5 font-mono text-sm text-primary">{settings.prefix}</code>
              </div>
              <div className="border-t border-border/70 pt-4">
                <p className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  <Terminal className="size-3.5" aria-hidden />
                  Reading command syntax
                </p>
                <div className="flex flex-col gap-2 text-sm">
                  <p className="flex items-center gap-2"><code className="rounded-md border border-border bg-card px-2 py-1 font-mono text-xs">{'<user>'}</code><span className="text-muted-foreground">Required argument</span></p>
                  <p className="flex items-center gap-2"><code className="rounded-md border border-border bg-card px-2 py-1 font-mono text-xs">{'[reason]'}</code><span className="text-muted-foreground">Optional argument</span></p>
                </div>
              </div>
              <p className="border-t border-border/70 pt-3 text-xs leading-5 text-muted-foreground">
                Each command entry includes its definition, copy-ready usage, aliases, and permission requirements when available.
              </p>
            </section>
          </header>

          <CommandBrowser commands={commands} prefix={settings.prefix} supportServerUrl={settings.supportServerUrl} initialCategory={initialCategory} />
        </div>
      </main>
      <Footer settings={settings} />
    </>
  )
}

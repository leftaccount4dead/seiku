'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, ChevronDown, Copy, Search, Terminal, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { BotCommand } from '@/lib/db/schema'

const unpublishedDescription = 'Description not included in the supplied command list.'

function getDefinition(description: string) {
  return description === unpublishedDescription ? 'No description has been published for this command yet.' : description
}

export function CommandBrowser({
  commands,
  prefix,
  supportServerUrl,
  initialCategory = 'All',
}: {
  commands: BotCommand[]
  prefix: string
  supportServerUrl: string
  initialCategory?: string
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(initialCategory)
  const [copied, setCopied] = useState<number | null>(null)
  const [copyFailed, setCopyFailed] = useState(false)

  const categories = useMemo(
    () => Array.from(new Set(commands.map((command) => command.category))).sort((a, b) => a.localeCompare(b)),
    [commands],
  )
  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return commands.filter((command) => {
      const matchesCategory = category === 'All' || command.category === category
      const searchableText = [command.name, command.category, command.description, command.usage, command.aliases, command.permissions]
        .join(' ')
        .toLowerCase()
      return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery))
    })
  }, [category, commands, query])

  async function copy(command: BotCommand) {
    try {
      await navigator.clipboard.writeText(`${prefix}${command.usage || command.name}`)
      setCopied(command.id)
      setCopyFailed(false)
      window.setTimeout(() => setCopied(null), 1600)
    } catch {
      setCopyFailed(true)
    }
  }

  const clearFilters = () => {
    setQuery('')
    setCategory('All')
  }

  return (
    <section aria-labelledby="command-directory-title" className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card/45 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <label htmlFor="command-search" className="sr-only">Search command documentation</label>
          <input
            id="command-search"
            type="text"
            role="searchbox"
            inputMode="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Search names, aliases, or usage"
            className="scroll-mt-32 h-11 w-full rounded-xl border border-input bg-background/75 pl-10 pr-10 text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="scroll-mt-32 absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>
        <p className="shrink-0 text-sm text-muted-foreground" aria-live="polite">
          <span className="font-mono font-medium text-foreground">{filtered.length}</span>{' '}
          {filtered.length === 1 ? 'command' : 'commands'} found
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
        <aside className="flex flex-col gap-3 rounded-2xl border border-border bg-card/30 p-3 lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-3 px-2 py-1">
            <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Browse categories</h2>
            <span className="font-mono text-[10px] text-muted-foreground">{categories.length}</span>
          </div>
          <nav aria-label="Command categories" className="grid max-h-72 grid-cols-2 gap-1 overflow-y-auto pr-1 lg:grid-cols-1">
            {[{ name: 'All', count: commands.length }, ...categories.map((name) => ({
              name,
              count: commands.filter((command) => command.category === name).length,
            }))].map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setCategory(item.name)}
                aria-pressed={category === item.name}
                className={cn(
                  'inline-flex min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  category === item.name
                    ? 'bg-primary/10 font-medium text-primary'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                )}
              >
                <span className="truncate">{item.name === 'All' ? 'All commands' : item.name}</span>
                <span className="shrink-0 font-mono text-[10px] tabular-nums opacity-70">{item.count}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <header className="flex flex-wrap items-end justify-between gap-3 px-1">
            <div className="flex flex-col gap-1">
              <p className="font-mono text-[10px] uppercase tracking-widest text-primary">Command reference</p>
              <h2 id="command-directory-title" className="text-2xl font-semibold tracking-tight text-balance">
                {category === 'All' ? 'All commands' : category}
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Showing <span className="font-mono text-foreground">{filtered.length}</span> of <span className="font-mono text-foreground">{commands.length}</span>
            </p>
          </header>

          {filtered.length === 0 ? (
            commands.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/30 px-6 py-12 text-center sm:py-16">
                <span className="flex size-11 items-center justify-center rounded-xl border border-border bg-background text-primary">
                  <Terminal className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">No commands published yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  The public catalog is empty right now. Explore the feature previews or ask the Seiku team which commands are currently available.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link href="/#features" className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3.5 text-sm font-medium transition-colors hover:bg-secondary">
                    Explore features
                  </Link>
                  <a href={supportServerUrl} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90">
                    Ask in support
                    <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
                <p className="text-sm text-muted-foreground">No commands match this search and category.</p>
                <button type="button" onClick={clearFilters} className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Clear filters
                </button>
              </div>
            )
          ) : (
            <ul className="grid gap-3 xl:grid-cols-2">
              {filtered.map((command) => {
                const syntax = `${prefix}${command.usage || command.name}`
                const definition = getDefinition(command.description)
                const hasPermissions = Boolean(command.permissions && command.permissions !== 'None')

                return (
                  <li key={command.id} className="min-w-0">
                    <article className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card/45 p-4 transition-colors hover:border-primary/30 hover:bg-card/75 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-col gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-border bg-background/60 px-2 py-0.5 text-[10px] text-muted-foreground">{command.category}</span>
                            {hasPermissions && <span className="text-[10px] font-medium text-lilac">{command.permissions}</span>}
                          </div>
                          <h3 className="font-mono text-base font-semibold tracking-tight"><span className="text-primary">{prefix}</span>{command.name}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => copy(command)}
                          aria-label={`${copied === command.id ? 'Copied' : 'Copy'} ${syntax}`}
                          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-background/70 px-3 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {copied === command.id ? <Check className="size-3.5 text-success" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                          {copied === command.id ? 'Copied' : 'Copy'}
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Definition</p>
                        <p className="text-sm leading-6 text-muted-foreground text-pretty">{definition}</p>
                      </div>

                      <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border/70 bg-background/75 px-3 py-2.5">
                        <Terminal className="size-3.5 shrink-0 text-primary" aria-hidden />
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">Usage</span>
                          <code className="break-words font-mono text-xs text-foreground/90">{syntax}</code>
                        </div>
                      </div>

                      <details className="group border-t border-border/70 pt-3">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                          <span>Aliases and permissions</span>
                          <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                        </summary>
                        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                          <div className="flex flex-col gap-1">
                            <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Aliases</dt>
                            <dd className="break-words font-mono text-xs text-foreground/90">{command.aliases || 'No aliases listed'}</dd>
                          </div>
                          <div className="flex flex-col gap-1">
                            <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Required permissions</dt>
                            <dd className="text-xs text-foreground/90">{hasPermissions ? command.permissions : 'No specific permission requirement listed'}</dd>
                          </div>
                        </dl>
                      </details>
                    </article>
                  </li>
                )
              })}
            </ul>
          )}

          <p className="min-h-5 text-xs text-muted-foreground" role="status" aria-live="polite">
            {copyFailed ? 'Clipboard access is unavailable in this browser.' : copied !== null ? 'Command usage copied to your clipboard.' : `Use ${prefix} before the command in Discord.`}
          </p>
        </div>
      </div>
    </section>
  )
}

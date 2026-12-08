'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, Copy, Terminal } from 'lucide-react'
import type { BotCommand } from '@/lib/db/schema'
import { cn } from '@/lib/utils'

export function CommandShelf({ commands, prefix }: { commands: BotCommand[]; prefix: string }) {
  const categories = useMemo(() => {
    const available = Array.from(new Set(commands.map((command) => command.category)))
    const featured = ['Moderation', 'Antinuke', 'Automod', 'Embed Builder', 'Embeds', 'Tickets', 'Music']
      .filter((item) => available.includes(item))
    const remaining = available.filter((item) => !featured.includes(item))
    return ['All', ...featured.slice(0, 5), ...remaining.slice(0, Math.max(0, 5 - featured.length))]
  }, [commands])
  const [category, setCategory] = useState('All')
  const [copied, setCopied] = useState<number | null>(null)
  const [copyFailed, setCopyFailed] = useState(false)
  const visibleCommands = commands
    .filter((command) => category === 'All' || command.category === category)
    .slice(0, 4)

  async function copyCommand(command: BotCommand) {
    try {
      await navigator.clipboard.writeText(`${prefix}${command.usage || command.name}`)
      setCopied(command.id)
      setCopyFailed(false)
      window.setTimeout(() => setCopied(null), 1600)
    } catch {
      setCopyFailed(true)
    }
  }

  return (
    <section id="commands" className="scroll-mt-24 border-b border-border/70">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <header className="mb-8 flex flex-col gap-5 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex max-w-2xl flex-col gap-3">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
              <Terminal className="size-3.5" aria-hidden />
              From the live command index
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Useful commands, ready to go.</h2>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">Pick a category, copy the syntax, and run it in your Discord server.</p>
          </div>
          <Link href="/commands" className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium transition-colors hover:border-primary/30 hover:bg-secondary">
            Browse all {commands.length} commands
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </header>

        <div className="mb-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter command examples">
          {categories.map((item) => {
            const count = item === 'All' ? commands.length : commands.filter((command) => command.category === item).length
            return (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={cn(
                  'inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  category === item ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-card/60 text-muted-foreground hover:text-foreground',
                )}
              >
                {item}
                <span className="font-mono text-[10px] opacity-70">{count}</span>
              </button>
            )
          })}
        </div>

        {visibleCommands.length > 0 ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {visibleCommands.map((command, index) => (
              <li key={command.id} className="min-w-0">
                <article className="group flex h-full flex-col gap-4 rounded-2xl border border-border bg-card/45 p-4 transition-colors hover:border-primary/30 hover:bg-card/75 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="font-mono text-sm font-semibold tracking-tight"><span className="text-primary">{prefix}</span>{command.name}</code>
                        <span className="rounded-full border border-border bg-background/60 px-2 py-0.5 text-[10px] text-muted-foreground">{command.category}</span>
                      </div>
                      <p className="text-sm leading-5 text-muted-foreground text-pretty">
                        {command.description === 'Description not included in the supplied command list.' ? 'Command details are being added.' : command.description}
                      </p>
                    </div>
                    <span className="pt-0.5 font-mono text-[10px] text-muted-foreground/65">{String(index + 1).padStart(2, '0')}</span>
                  </div>

                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border/70 bg-background/75 px-3 py-2.5">
                    <Terminal className="size-3.5 shrink-0 text-primary" aria-hidden />
                    <code className="min-w-0 flex-1 break-words font-mono text-xs text-foreground/90">{prefix}{command.usage || command.name}</code>
                    <button type="button" onClick={() => copyCommand(command)} aria-label={`${copied === command.id ? 'Copied' : 'Copy'} ${prefix}${command.usage || command.name}`} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {copied === command.id ? <Check className="size-3.5 text-success" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                      {copied === command.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/30 px-6 py-10 text-center">
            <Terminal className="size-5 text-primary" aria-hidden />
            <h3 className="mt-3 font-semibold">No commands published yet</h3>
            <p className="mt-1 max-w-md text-sm leading-6 text-muted-foreground">Once commands are published, copy-ready examples will appear here.</p>
            <Link href="/commands" className="mt-4 text-sm font-medium text-primary hover:underline">Open command directory</Link>
          </div>
        )}
        <p className="mt-3 min-h-5 text-xs text-muted-foreground" role="status" aria-live="polite">
          {copyFailed ? 'Clipboard access is unavailable in this browser.' : copied !== null ? 'Command copied to your clipboard.' : `The configured prefix is ${prefix}.`}
        </p>
      </div>
    </section>
  )
}

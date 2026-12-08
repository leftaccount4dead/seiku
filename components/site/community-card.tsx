'use client'

import Link from 'next/link'
import { Activity, ArrowUpRight, Command, UsersRound } from 'lucide-react'
import { BotAvatar } from '@/components/bot-avatar'
import { useLiveStats } from '@/components/site/live-stats'
import type { PublicSettings, PublicStats } from '@/lib/site'
import { cn } from '@/lib/utils'

export function CommunityCard({ settings, initialStats }: { settings: PublicSettings; initialStats: PublicStats }) {
  const { data } = useLiveStats(initialStats)
  const stats = data ?? initialStats
  const metrics = [
    { label: 'Servers', value: stats.guildCount, icon: Activity },
    { label: 'Members', value: stats.memberCount, icon: UsersRound },
    { label: 'Commands', value: stats.commandCount, icon: Command },
  ]
  const numberFormat = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

  return (
    <section id="status" aria-labelledby="community-overview-title" className="scroll-mt-28 overflow-hidden rounded-[1.4rem] border border-border bg-card/80 shadow-2xl shadow-black/20 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <BotAvatar className="size-10 shrink-0" label="" />
          <div className="flex min-w-0 flex-col gap-1">
            <h2 id="community-overview-title" className="truncate text-sm font-semibold">{settings.botName} overview</h2>
            <p className="text-xs text-muted-foreground">Community status</p>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-background/70 px-2.5 py-1.5 text-[11px] text-muted-foreground" aria-live="polite">
          <span className={cn('size-1.5 rounded-full', stats.connected ? 'bg-success' : 'bg-muted-foreground')} aria-hidden />
          {stats.connected ? 'Live connection' : 'Connection offline'}
        </span>
      </div>
      <dl className="grid grid-cols-3 divide-x divide-border">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex min-w-0 flex-col gap-3 px-3 py-4 sm:px-5 sm:py-5">
            <dt className="flex items-center gap-1.5 text-[11px] text-muted-foreground sm:text-xs">
              <Icon className="size-3.5 shrink-0 text-primary" aria-hidden />
              {label}
            </dt>
            <dd className="truncate text-xl font-semibold tabular-nums tracking-tight sm:text-2xl">{numberFormat.format(value)}</dd>
          </div>
        ))}
      </dl>
      <Link href="/commands" className="flex items-center justify-between gap-3 border-t border-border px-5 py-4 text-sm transition-colors hover:bg-secondary/50">
        <span className="font-medium">Browse the command directory</span>
        <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden />
      </Link>
    </section>
  )
}

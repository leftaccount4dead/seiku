'use client'

import useSWR from 'swr'
import type { PublicStats } from '@/lib/site'

const fetcher = (url: string) => fetch(url).then((r) => r.json() as Promise<PublicStats>)
const format = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

export function useLiveStats(fallbackData: PublicStats) {
  return useSWR('/api/stats', fetcher, { fallbackData, refreshInterval: 60_000 })
}

export function LiveStats({ initial }: { initial: PublicStats }) {
  const { data } = useLiveStats(initial)
  const stats = data ?? initial

  const items = [
    { label: 'Servers', value: stats.guildCount },
    { label: 'Users', value: stats.memberCount },
    { label: 'Commands', value: stats.commandCount },
  ]

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
        <span className="relative flex size-2">
          {stats.connected && (
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
          )}
          <span
            className={`relative inline-flex size-2 rounded-full ${stats.connected ? 'bg-success' : 'bg-muted-foreground'}`}
          />
        </span>
        {stats.connected ? 'Live stats' : 'Stats offline'}
      </div>
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col">
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="text-3xl font-semibold tabular-nums tracking-tight">
              {format.format(item.value)}
              {item.label !== 'Commands' && item.value > 0 && <span className="text-primary">+</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

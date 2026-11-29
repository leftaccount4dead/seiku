'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { motion, AnimatePresence } from 'motion/react'
import { STATUS_URL } from '@/lib/seiku-data'
import { cn } from '@/lib/utils'

type StatusData = {
  ok: boolean
  latency_ms: number | null
  guilds: number | null
  diagnostic?: {
    state: string
    httpStatus: number | null
    checkedAt: string
    lastSuccessfulFetch: string | null
    upstream: string | null
    errorCode?: string | null
    error: string | null
  }
}

const fetchStatus = async (url: string): Promise<StatusData> => {
  const response = await fetch(url)
  return response.json()
}

function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-muted/60', className)} />
}

function LoadingSkeleton() {
  return (
    <motion.div
      key="loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-primary" />
          </span>
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-4 w-52" />
      </div>

      {/* Summary cards skeleton */}
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.35 }}
            className="rounded-md border border-border/50 bg-card/40 p-5"
          >
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-2 h-8 w-20" />
          </motion.div>
        ))}
      </div>

      <Skeleton className="mt-10 h-6 w-16" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.35 }}
            className="rounded-md border border-border/50 bg-card/40 p-5"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4">
              {[0, 1, 2].map((j) => (
                <div key={j}>
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="mt-1.5 h-4 w-16" />
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <span className="inline-block size-1.5 animate-bounce rounded-full bg-primary [animation-delay:0ms]" />
        <span className="inline-block size-1.5 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />
        <span className="inline-block size-1.5 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
        <span className="ml-1">fetching status…</span>
      </div>
    </motion.div>
  )
}

export function StatusBoard() {
  const { data, error, isLoading } = useSWR<StatusData>(STATUS_URL, fetchStatus, {
    refreshInterval: 30_000,
    revalidateOnFocus: false,
  })
  const [lastSuccessfulFetch, setLastSuccessfulFetch] = useState<string | null>(null)

  useEffect(() => {
    if (data?.ok && data.diagnostic?.lastSuccessfulFetch) {
      setLastSuccessfulFetch(data.diagnostic.lastSuccessfulFetch)
    }
  }, [data?.ok, data?.diagnostic?.lastSuccessfulFetch])

  const online = !error && data?.ok === true
  const latencyLabel = typeof data?.latency_ms === 'number' && Number.isFinite(data.latency_ms)
    ? `${Math.round(data.latency_ms)}ms`
    : '—'
  const guildLabel = typeof data?.guilds === 'number' && Number.isFinite(data.guilds)
    ? data.guilds.toLocaleString()
    : '—'
  const diagnosticState = error ? 'offline' : data?.diagnostic?.state ?? 'offline'
  const statusLabel = {
    online: 'Connected',
    timeout: 'Timed out',
    auth_failure: 'Authentication failure',
    server_error: 'Server error',
    configuration_error: 'Configuration error',
    offline: 'Offline',
  }[diagnosticState] ?? 'Offline'
  const diagnosticError = data?.diagnostic?.error ?? (error instanceof Error ? error.message : null)

  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <LoadingSkeleton key="skeleton" />
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-2"
          >
            <div className="flex items-center gap-2.5">
              <span className={cn('relative flex size-2.5 rounded-full', online ? 'bg-primary' : 'bg-muted-foreground')} />
              <span className={cn('text-sm font-medium', online ? 'text-primary' : 'text-muted-foreground')}>
                {online ? 'all systems operational' : 'status unavailable'}
              </span>
            </div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              status
            </h1>
            <p className="max-w-lg text-sm text-muted-foreground">live health of Seiku</p>
          </motion.div>

          {/* Summary */}
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { label: 'bot latency', value: latencyLabel },
              { label: 'servers', value: guildLabel },
              { label: 'connection', value: online ? 'online' : 'offline' },
            ].map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
                className="rounded-md border border-border/70 bg-card/50 p-5"
              >
                <p className="text-xs text-muted-foreground">{card.label}</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">{card.value}</p>
              </motion.div>
            ))}
          </div>

          <h2 className="mt-10 text-lg font-semibold tracking-tight">Runtime</h2>
          <div className="mt-4 rounded-md border border-border/70 bg-card/50 p-5">
            <p className="font-medium">{online ? 'Connected to Discord' : 'No live connection'}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {isLoading
                ? 'Checking Seiku health…'
                : diagnosticError ?? (online ? `${guildLabel} servers connected` : 'The bot API could not be reached.')}
            </p>
          </div>

          {/* Temporary diagnostics; remove this section after deployment verification. */}
          <section aria-label="Temporary API diagnostics" className="mt-8 rounded-md border border-border/70 bg-card/40 p-5">
            <h2 className="text-sm font-semibold">API diagnostics</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">API connection</dt>
                <dd className={cn('mt-1 font-medium', online ? 'text-primary' : 'text-foreground')}>
                  {isLoading ? 'Loading' : statusLabel}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last successful fetch</dt>
                <dd className="mt-1 font-medium">
                  {lastSuccessfulFetch ? new Date(lastSuccessfulFetch).toLocaleString() : 'None this session'}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">HTTP status</dt>
                <dd className="mt-1 font-medium">{data?.diagnostic?.httpStatus ?? 'No response'}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Upstream target</dt>
                <dd className="mt-1 break-all font-medium">{data?.diagnostic?.upstream ?? 'Not configured'}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Returned guild count</dt>
                <dd className="mt-1 font-medium">{guildLabel}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted-foreground">Error</dt>
                <dd className="mt-1 break-words font-medium">{diagnosticError ?? 'None'}</dd>
              </div>
            </dl>
          </section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

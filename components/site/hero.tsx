import Link from 'next/link'
import { ArrowRight, ArrowUpRight, ShieldCheck, Sparkles } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { CommunityCard } from '@/components/site/community-card'
import { cn } from '@/lib/utils'
import type { PublicSettings, PublicStats } from '@/lib/site'

export function Hero({ settings, stats }: { settings: PublicSettings; stats: PublicStats }) {
  return (
    <section className="site-hero-field relative isolate overflow-hidden border-b border-border/70">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,oklch(0.7_0.13_230/10%),transparent_55%)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:py-24">
        <div className="flex flex-col items-start gap-7">
          <p className="flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" aria-hidden />
            Discord, with the busywork handled
          </p>
          <div className="flex flex-col gap-4">
            <h1 className="max-w-2xl text-5xl font-semibold leading-[1.03] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Your server.<br />
              <span className="text-gradient">Running smoother.</span>
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">{settings.tagline}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {settings.botInviteUrl ? (
              <a href={settings.botInviteUrl} target="_blank" rel="noreferrer" className={cn(buttonVariants({ size: 'lg' }), 'h-11 gap-2 px-5 font-semibold')}>
                Invite {settings.botName}
                <ArrowUpRight data-icon="inline-end" aria-hidden />
              </a>
            ) : (
              <Link href="/commands" className={cn(buttonVariants({ size: 'lg' }), 'h-11 gap-2 px-5 font-semibold')}>
                Browse commands
                <ArrowRight data-icon="inline-end" aria-hidden />
              </Link>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2"><Sparkles className="size-3.5 text-primary" aria-hidden /> Moderation and safety</span>
            <span className="inline-flex items-center gap-2"><Sparkles className="size-3.5 text-primary" aria-hidden /> Tools for your community</span>
          </div>
        </div>

        <CommunityCard settings={settings} initialStats={stats} />
      </div>
    </section>
  )
}

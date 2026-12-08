import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Filter, LayoutDashboard, Music2, ScrollText, ShieldCheck, ShieldPlus, TicketCheck, TrendingUp } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  AntiNukePreview,
  AutoModPreview,
  DashboardPreview,
  LevelingPreview,
  LoggingPreview,
  ModerationPreview,
  TicketsPreview,
} from '@/components/site/feature-previews'
import { MusicPreview } from '@/components/site/music-preview-player'

const featureCards = [
  {
    id: 'moderation',
    title: 'Moderation with context',
    description: 'Keep actions clear with a reason, duration, and a case your team can refer back to.',
    icon: ShieldCheck,
    preview: <ModerationPreview />,
  },
  {
    id: 'protection',
    title: 'Guardrails for server changes',
    description: 'Set limits around risky channel and role changes, and keep a clear trail for staff review.',
    icon: ShieldPlus,
    preview: <AntiNukePreview />,
  },
  {
    id: 'automod',
    title: 'A cleaner chat, automatically',
    description: 'Tune invite and spam filters to match the pace and rules of your community.',
    icon: Filter,
    preview: <AutoModPreview />,
  },
  {
    id: 'tickets',
    title: 'Help, without the pile-up',
    description: 'Give members a private, organized way to reach your team when they need support.',
    icon: TicketCheck,
    preview: <TicketsPreview />,
  },
  {
    id: 'music',
    title: 'Make room for music',
    description: 'Keep a shared listening session moving while your community hangs out.',
    icon: Music2,
    preview: <MusicPreview />,
  },
  {
    id: 'levels',
    title: 'Celebrate the regulars',
    description: 'Recognize participation with activity-based progress that gives members a reason to return.',
    icon: TrendingUp,
    preview: <LevelingPreview />,
  },
  {
    id: 'logging',
    title: 'Know what changed',
    description: 'Choose which message and member events to keep in a dedicated log channel.',
    icon: ScrollText,
    preview: <LoggingPreview />,
  },
  {
    id: 'dashboard',
    title: 'Settings in one place',
    description: 'Keep moderation, music, tickets, and other server options together in the dashboard.',
    icon: LayoutDashboard,
    preview: <DashboardPreview />,
  },
]

export function Features({ botName }: { botName: string }) {
  return (
    <section id="features" className="scroll-mt-24 border-b border-border/70">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <header className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex max-w-2xl flex-col gap-3">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">The {botName} toolkit</p>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">The useful stuff, in one place.</h2>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Moderation, support, music, and server settings without bouncing between tools.
            </p>
          </div>
          <Link href="/commands" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'w-fit gap-2 px-4')}>
            Browse commands
            <ArrowRight data-icon="inline-end" aria-hidden />
          </Link>
        </header>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featureCards.map(({ id, title, description, icon: Icon, preview }) => (
            <article key={id} className="overflow-hidden rounded-2xl border border-border bg-card/40 transition-colors hover:border-primary/25">
              <div className="flex min-h-72 items-center justify-center overflow-hidden border-b border-border bg-[radial-gradient(ellipse_at_top,oklch(1_0_0/3%),transparent_70%)] p-5 sm:p-6">
                <div className="w-full max-w-md">
                  <div className="mb-3 flex items-center justify-between gap-3 px-0.5">
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Feature preview</span>
                    <span className="rounded-full border border-border bg-background/80 px-2 py-0.5 text-[10px] text-muted-foreground">Example</span>
                  </div>
                  {preview}
                </div>
              </div>
              <div className="flex min-h-40 flex-col justify-between gap-5 p-6">
                <div className="flex gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-primary">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-base font-semibold tracking-tight">{title}</h3>
                    <p className="text-sm leading-6 text-muted-foreground">{description}</p>
                  </div>
                </div>
                <Link href="/commands" className="inline-flex w-fit items-center gap-1.5 pl-12 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                  Explore commands
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
          <ArrowUpRight className="size-3.5 shrink-0 text-primary" aria-hidden />
          Previews are illustrative; browse the live command catalog for published commands and syntax.
        </p>
      </div>
    </section>
  )
}

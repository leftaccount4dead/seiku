import Link from 'next/link'
import { ArrowDown, ArrowUpRight, Music2, ShieldCheck, TicketCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-hidden">
      <SiteNavbar />

      <main className="page-enter mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pb-10 pt-28 sm:px-8 sm:pt-36">
        <section className="relative flex min-h-[min(650px,calc(100svh-8rem))] flex-col justify-center overflow-hidden border-b border-border/70 pb-14 sm:pb-20">
          <div className="hero-lines pointer-events-none absolute inset-x-[-18%] bottom-[-8%] h-[72%] -rotate-2 opacity-90" aria-hidden="true" />
          <div className="relative max-w-5xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/60 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur">
              <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_12px_oklch(0.75_0.16_155_/_0.65)]" />
              built for better communities
            </div>

            <h1 className="max-w-5xl text-balance text-6xl font-semibold leading-[0.94] tracking-[-0.055em] sm:text-7xl lg:text-8xl">
              Seiku makes
              <br />
              <span className="text-primary">server life</span> easier.
            </h1>

            <p className="mt-7 max-w-2xl text-balance text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Moderation, protection, music, and the little things that keep a community moving. One thoughtful toolkit, right inside Discord.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 justify-center gap-2 px-6 font-medium">
                <Link href="/invite">
                  Add Seiku to Discord
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 justify-center gap-2 border-border bg-background/70 px-6">
                <Link href="/commands">
                  Explore commands
                  <ArrowDown className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative mt-14 grid gap-0 border-t border-border/70 pt-6 sm:mt-20 sm:grid-cols-3 sm:pt-8">
            <Feature icon={<ShieldCheck className="size-4" />} label="Protection" detail="Moderation that scales with your server." />
            <Feature icon={<TicketCheck className="size-4" />} label="Community" detail="Tickets, roles, welcomes, and events." />
            <Feature icon={<Music2 className="size-4" />} label="Good extras" detail="Music, leveling, and useful little tools." />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}

function Feature({ icon, label, detail }: { icon: React.ReactNode; label: string; detail: string }) {
  return (
    <div className="flex items-start gap-3 border-b border-border/50 py-4 sm:border-b-0 sm:py-0 sm:pr-8">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card/70 text-primary">
        {icon}
      </span>
      <div>
        <h2 className="text-sm font-medium">{label}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{detail}</p>
      </div>
    </div>
  )
}

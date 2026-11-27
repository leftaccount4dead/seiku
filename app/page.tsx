import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Music2,
  Search,
  Sparkles,
  ShieldCheck,
  TicketCheck,
  UsersRound,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Reveal } from '@/components/reveal'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { SUPPORT_URL } from '@/lib/seiku-data'
import seikuIcon from '../Untitled.png'

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-hidden">
      <SiteNavbar />

      <main className="page-enter mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pb-12 pt-28 sm:px-8 sm:pt-32 lg:px-10">
        <section className="home-hero relative grid flex-1 items-center gap-12 py-10 md:gap-14 lg:min-h-[min(670px,calc(100svh-9rem))] lg:grid-cols-[1.03fr_0.97fr] lg:gap-16 lg:py-12">
          <div className="relative z-10 mx-auto w-full max-w-xl lg:mx-0">
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/[0.09] bg-white/[0.035] px-3.5 py-2 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-sky-400" />
              A better toolkit for your community
            </div>

            <h1 className="max-w-xl text-balance text-[clamp(2.8rem,6.4vw,5.25rem)] font-semibold leading-[1] tracking-[-0.055em] lg:text-[4rem]">
              <span className="block">Seiku makes</span>
              <span className="block text-primary">server life easier.</span>
            </h1>

            <p className="mt-6 max-w-lg text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Moderation, protection, music, and the everyday tools that help Discord communities feel at home.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-11 justify-center gap-2 rounded-lg px-5 font-medium shadow-[0_8px_24px_-16px_oklch(0.68_0.15_238_/_0.9)]">
                <Link href="/invite">
                  Add Seiku to Discord
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 justify-center gap-2 rounded-lg border-white/10 bg-white/[0.025] px-5 text-foreground hover:bg-white/[0.06]">
                <Link href="/commands">
                  Browse commands
                  <ArrowDown className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-5 text-xs text-muted-foreground sm:text-sm">
              <span className="inline-flex items-center gap-2"><Check className="size-3.5 text-primary" /> Easy to set up</span>
              <span className="inline-flex items-center gap-2"><Check className="size-3.5 text-primary" /> Useful every day</span>
            </div>
          </div>

          <CommandPreview />
        </section>

        <section aria-label="Seiku features" className="grid gap-3 border-t border-white/[0.08] py-7 sm:grid-cols-3 lg:gap-4 lg:py-8">
          <Feature icon={<ShieldCheck className="size-[18px]" />} label="Protection" detail="Keep conversations and members safer." />
          <Feature icon={<TicketCheck className="size-[18px]" />} label="Community" detail="Bring roles, tickets, and welcomes together." />
          <Feature icon={<Music2 className="size-[18px]" />} label="Good extras" detail="Music and small tools people come back to." />
        </section>

        <Reveal className="border-t border-white/[0.08]">
          <section aria-labelledby="toolkit-heading" className="py-16 sm:py-24">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
              <div className="max-w-md">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">A toolkit that keeps pace</p>
                <h2 id="toolkit-heading" className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  The right tools for every part of your server.
                </h2>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  From the behind-the-scenes settings to the conversations everyone joins, Seiku brings useful tools into one place.
                </p>
                <Link href="/commands" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-foreground">
                  Explore the command directory <ArrowRight className="size-4" />
                </Link>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <FeatureCategory
                  icon={<ShieldCheck className="size-4" />}
                  title="Server management"
                  detail="Keep the important settings and safeguards close at hand."
                  examples="Moderation · AutoMod · Logging · Verification"
                />
                <FeatureCategory
                  icon={<UsersRound className="size-4" />}
                  title="Community life"
                  detail="Give members more ways to take part and feel at home."
                  examples="Welcome · Tickets · Polls · Birthdays"
                />
                <FeatureCategory
                  icon={<BookOpen className="size-4" />}
                  title="Everyday tools"
                  detail="Find handy utilities for the little moments in chat."
                  examples="Music · Stats · Reminders · Last.fm"
                />
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section aria-labelledby="commands-heading" className="command-showcase relative overflow-hidden rounded-lg border border-white/[0.09] px-5 py-7 sm:px-8 sm:py-10 lg:px-11">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_100%_0%,oklch(0.36_0.11_245_/_0.16),transparent_58%)]" aria-hidden="true" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_0.9fr] lg:gap-14">
              <div className="max-w-lg">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Find your next move</p>
                <h2 id="commands-heading" className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  All your commands, easy to find.
                </h2>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Search by name or browse by category to find the right tool for what your server needs.
                </p>
                <Link href="/commands" className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
                  Browse commands <ArrowUpRight className="size-4" />
                </Link>
              </div>

              <div aria-label="Command directory categories" className="rounded-md border border-white/[0.09] bg-[#090d14]/75 p-4 sm:p-5">
                <div className="flex items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.035] px-3 py-2.5 text-xs text-muted-foreground">
                  <Search className="size-4" />
                  <span>Search Seiku commands</span>
                  <span className="ml-auto rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px]">/</span>
                </div>
                <div className="mt-4 space-y-1">
                  <CommandCategory label="Server management" count="Moderation, roles, logs" />
                  <CommandCategory label="Community and fun" count="Welcome, tickets, polls" />
                  <CommandCategory label="Information" count="Stats, utility, reminders" />
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal className="border-t border-white/[0.08]">
          <section aria-labelledby="faq-heading" className="grid gap-8 py-16 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div className="max-w-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Good to know</p>
              <h2 id="faq-heading" className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                A few quick answers.
              </h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                New here? Start with the basics, then explore at your own pace.
              </p>
            </div>

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="features" className="border-white/[0.09]">
                <AccordionTrigger className="py-5 text-left hover:no-underline">What can Seiku do?</AccordionTrigger>
                <AccordionContent className="max-w-2xl text-sm leading-6 text-muted-foreground">
                  Seiku includes server management, moderation, welcome tools, tickets, music, and everyday utilities. Browse the <Link href="/commands" className="text-primary hover:underline">command directory</Link> for the current list.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="setup" className="border-white/[0.09]">
                <AccordionTrigger className="py-5 text-left hover:no-underline">Where do I start?</AccordionTrigger>
                <AccordionContent className="text-sm leading-6 text-muted-foreground">
                  Add Seiku to your server, then browse the commands to find the tools you need.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="status" className="border-white/[0.09]">
                <AccordionTrigger className="py-5 text-left hover:no-underline">Where can I check Seiku’s status?</AccordionTrigger>
                <AccordionContent className="text-sm leading-6 text-muted-foreground">
                  The <Link href="/status" className="text-primary hover:underline">status page</Link> shows the live connection, latency, and server count when the status service is available.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="support" className="border-white/[0.09]">
                <AccordionTrigger className="py-5 text-left hover:no-underline">Where can I get help?</AccordionTrigger>
                <AccordionContent className="text-sm leading-6 text-muted-foreground">
                  {SUPPORT_URL ? <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Visit the Seiku support server on Discord.</a> : 'Visit the Seiku support server on Discord.'}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </section>
        </Reveal>

        <Reveal>
          <section className="relative overflow-hidden rounded-lg border border-primary/15 bg-primary/[0.055] px-5 py-9 sm:px-8 sm:py-12 lg:px-11">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_100%,oklch(0.36_0.11_245_/_0.14),transparent_55%)]" aria-hidden="true" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-xl">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Your community, your way</p>
                <h2 className="mt-3 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">Ready to see what Seiku can do?</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">Take a look through the commands or come say hello in the support server.</p>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <Button asChild className="h-10 rounded-md px-4">
                  <Link href="/commands">Explore commands <ArrowUpRight className="size-4" /></Link>
                </Button>
                {SUPPORT_URL && <Button asChild variant="outline" className="h-10 rounded-md border-white/10 bg-white/[0.025] px-4 text-foreground hover:bg-white/[0.06]">
                  <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">Get support</a>
                </Button>}
              </div>
            </div>
          </section>
        </Reveal>
      </main>
      <SiteFooter />
    </div>
  )
}

function CommandPreview() {
  return (
    <div className="command-preview relative mx-auto w-full max-w-[540px] lg:mx-0 lg:ml-auto">
      <div className="preview-halo pointer-events-none absolute -inset-8" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0b111a]/95 shadow-[0_28px_90px_-42px_oklch(0.15_0.035_245_/_0.95)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_100%_0%,oklch(0.36_0.11_245_/_0.16),transparent_58%)]" aria-hidden="true" />
        <div className="relative p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="relative block size-11 shrink-0 overflow-hidden rounded-xl border border-white/10 shadow-[0_8px_24px_-12px_oklch(0.6_0.15_240_/_0.8)]">
                <Image src={seikuIcon} alt="Seiku bot icon" fill sizes="44px" className="object-cover" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">Meet Seiku</p>
                <p className="mt-0.5 text-xs text-muted-foreground">A community bot for Discord</p>
              </div>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full border border-primary/15 bg-primary/[0.07] px-2.5 py-1.5 text-[10px] font-medium text-primary sm:inline-flex">
              <Sparkles className="size-3" /> MADE FOR COMMUNITIES
            </span>
          </div>

          <div className="mt-8 grid gap-7 sm:mt-10 sm:grid-cols-[1fr_0.9fr] sm:items-center sm:gap-8">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary/90">More time for your people</p>
              <h2 className="mt-3 max-w-[17ch] text-2xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-[2rem]">
                The little things that make a community work.
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                Seiku brings the everyday tools your server needs into one thoughtful toolkit.
              </p>
            </div>

            <div className="border-y border-white/[0.08] py-2">
              <p className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">A simple place to start</p>
              <StartStep number="01" label="Bring Seiku in" detail="Add the bot to your Discord server." />
              <StartStep number="02" label="Explore what it can do" detail="Browse the available commands." />
              <StartStep number="03" label="Find your favorites" detail="Start with what your community needs." />
            </div>
          </div>

          <div className="mt-7 flex items-center gap-2 border-t border-white/[0.08] pt-4 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            One bot, ready to grow with your community
          </div>
        </div>
      </div>
    </div>
  )
}

function StartStep({ number, label, detail }: { number: string; label: string; detail: string }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025] font-mono text-[10px] text-primary">
        {number}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-foreground">{label}</p>
        <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{detail}</p>
      </div>
    </div>
  )
}
  function FeatureCategory({
    icon,
    title,
    detail,
    examples,
  }: {
    icon: React.ReactNode
    title: string
    detail: string
    examples: string
  }) {
    return (
      <article className="rounded-md border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
        <span className="flex size-8 items-center justify-center rounded-md border border-primary/15 bg-primary/[0.08] text-primary">{icon}</span>
        <h3 className="mt-4 text-sm font-semibold">{title}</h3>
        <p className="mt-2 min-h-10 text-xs leading-5 text-muted-foreground">{detail}</p>
        <p className="mt-4 border-t border-white/[0.08] pt-3 text-[10px] leading-5 text-muted-foreground/80">{examples}</p>
      </article>
    )
  }

  function CommandCategory({ label, count }: { label: string; count: string }) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-sm px-2.5 py-2.5 transition-colors hover:bg-white/[0.04]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="size-1.5 shrink-0 rounded-full bg-primary/80" />
          <span className="truncate text-xs font-medium text-foreground">{label}</span>
        </div>
        <span className="hidden shrink-0 text-[10px] text-muted-foreground sm:block">{count}</span>
        <ArrowRight className="size-3.5 shrink-0 text-muted-foreground sm:hidden" />
      </div>
    )
  }

function Feature({ icon, label, detail }: { icon: React.ReactNode; label: string; detail: string }) {
  return (
    <div className="feature-tile flex min-h-[92px] items-start gap-3.5 px-4 py-4 sm:px-5">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.08] text-primary">
        {icon}
      </span>
      <div>
        <h2 className="text-sm font-semibold">{label}</h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">{detail}</p>
      </div>
    </div>
  )
}

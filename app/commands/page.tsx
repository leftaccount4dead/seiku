import type { Metadata } from 'next'
import { TerminalSquare } from 'lucide-react'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { Reveal } from '@/components/reveal'
import { CommandsBrowser } from './commands-browser'

export const metadata: Metadata = {
  title: 'Seiku commands',
  description: 'Browse Seiku bot commands',
}

export default function CommandsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNavbar />

      <main className="page-enter mx-auto w-full max-w-7xl flex-1 px-5 pb-16 pt-28 sm:px-8 sm:pt-32">
        <Reveal>
          <div className="flex items-end justify-between gap-6 border-b border-border/70 pb-7">
            <div>
              <span className="mb-4 inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-primary">
                <TerminalSquare className="size-4" aria-hidden="true" />
              </span>
              <h1 className="text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                Commands
              </h1>
              <p className="mt-2 max-w-lg text-sm text-muted-foreground">
                Browse Seiku’s tools by category, or search for a command.
              </p>
            </div>
            <span className="hidden pb-1 font-mono text-xs text-muted-foreground md:block">PREFIX&nbsp; ,</span>
          </div>
        </Reveal>

        <div className="mt-7">
          <CommandsBrowser />
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

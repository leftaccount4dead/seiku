import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Headset } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { PublicSettings } from '@/lib/site'

export function Cta({ settings, commandCount }: { settings: PublicSettings; commandCount: number }) {
  return (
    <section>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-xl flex-col gap-3">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-primary">
              <Headset className="size-4" aria-hidden />
              Support
            </p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Need a hand getting started?</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Join the {settings.botName} support server for help, updates, and community questions.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={settings.supportServerUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ size: 'lg' }), 'h-11 px-5 font-semibold')}
            >
              Join support server
              <ArrowUpRight data-icon="inline-end" aria-hidden />
            </a>
            {settings.botInviteUrl ? (
              <a href={settings.botInviteUrl} target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 px-5')}>
                Add {settings.botName}
              </a>
            ) : (
              <Link href="/commands" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 px-5')}>
                {commandCount > 0 ? `Browse ${commandCount} commands` : 'Browse commands'}
                <ArrowRight data-icon="inline-end" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

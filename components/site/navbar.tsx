import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { BotAvatar } from '@/components/bot-avatar'
import { MoreMenu } from '@/components/site/more-menu'
import type { PublicSettings } from '@/lib/site'

const links = [{ href: '/docs', label: 'Docs' }]

export function Navbar({ settings }: { settings: PublicSettings }) {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="mx-auto max-w-[60rem] rounded-full border border-border/80 bg-background/85 p-1.5 shadow-lg shadow-black/10 backdrop-blur-2xl">
        <nav aria-label="Main" className="flex h-11 items-center justify-between gap-2 px-2 sm:px-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <BotAvatar className="size-7" />
            <span className="text-sm font-semibold tracking-tight">{settings.botName}</span>
          </Link>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {links.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="rounded-full px-3 py-2 text-[13px] text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground">
                  {link.label}
                </Link>
              </li>
            ))}
            <MoreMenu />
            <li>
              <a href={settings.supportServerUrl} target="_blank" rel="noreferrer" className="rounded-full px-3 py-2 text-[13px] text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground">
                Support
              </a>
            </li>
          </ul>

          <div className="flex shrink-0 items-center gap-2">
            {settings.botInviteUrl && (
              <a href={settings.botInviteUrl} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Invite
                <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            )}
          </div>
        </nav>
      </div>

      <ul aria-label="Main navigation" className="mx-auto mt-2 flex max-w-[60rem] flex-wrap gap-1 rounded-2xl border border-border/80 bg-background/85 px-2 py-1.5 backdrop-blur-xl lg:hidden">
        {links.map((link) => (
          <li key={link.label} className="shrink-0">
            <Link href={link.href} className="block whitespace-nowrap rounded-full px-1.5 py-1.5 text-[11px] text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground">
              {link.label}
            </Link>
          </li>
        ))}
        <MoreMenu compact />
        <li className="shrink-0">
          <a href={settings.supportServerUrl} target="_blank" rel="noreferrer" className="block whitespace-nowrap rounded-full px-1.5 py-1.5 text-[11px] text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground">
            Support
          </a>
        </li>
      </ul>
    </header>
  )
}

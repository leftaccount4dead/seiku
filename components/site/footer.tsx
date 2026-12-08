import Link from 'next/link'
import { BotAvatar } from '@/components/bot-avatar'
import type { PublicSettings } from '@/lib/site'

export function Footer({ settings }: { settings: PublicSettings }) {
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="flex max-w-xs flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <BotAvatar className="size-8" />
            <span className="font-semibold">{settings.botName}</span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{settings.tagline}</p>
        </div>

        <div className="grid grid-cols-2 gap-10 text-sm">
          <div className="flex flex-col gap-2.5">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Explore</p>
            {settings.botInviteUrl && (
              <a href={settings.botInviteUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-primary">
                Invite {settings.botName}
              </a>
            )}
            <Link href="/commands" className="transition-colors hover:text-primary">Commands & docs</Link>
            <Link href="/embeds" className="transition-colors hover:text-primary">Embed builder</Link>
            <Link href="/updates" className="transition-colors hover:text-primary">Update log</Link>
            <Link href="/#features" className="transition-colors hover:text-primary">Features</Link>
          </div>
          <div className="flex flex-col gap-2.5">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Community</p>
            <a href={settings.supportServerUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-primary">Support server</a>
          </div>
        </div>
      </div>
      <div className="border-t border-border/60">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-muted-foreground sm:px-6">
          © 2026 Seiku.
        </p>
      </div>
    </footer>
  )
}

'use client'

import Link from 'next/link'
import { useId, useRef, useState } from 'react'
import { ArrowRight, BookOpen, Braces, ChevronDown, History } from 'lucide-react'

const menuLinks = [
  {
    href: '/commands',
    label: 'Documentation',
    description: 'Browse published commands',
    icon: BookOpen,
  },
  {
    href: '/embeds',
    label: 'Embed builder',
    description: 'Make a message preview',
    icon: Braces,
  },
  {
    href: '/updates',
    label: 'Update log',
    description: 'Owner announcements and changes',
    icon: History,
  }
]

export function MoreMenu({ compact = false }: { compact?: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const panelId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)

  return (
    <li
      className="relative shrink-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setIsOpen(false)
          triggerRef.current?.focus()
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className={compact
          ? 'inline-flex items-center gap-1 rounded-full px-1.5 py-1.5 text-[11px] text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
          : 'inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'}
      >
        More
        <ChevronDown className={`size-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <div
        id={panelId}
        hidden={!isOpen}
        className={compact
            ? 'fixed left-1/2 top-10 w-[min(92vw,28rem)] -translate-x-1/2 rounded-2xl border border-border bg-background p-2 shadow-2xl shadow-black/30 backdrop-blur-xl'
            : 'absolute left-0 top-[calc(100%+0.65rem)] w-[min(92vw,28rem)] rounded-2xl border border-border bg-background p-2 shadow-2xl shadow-black/30 backdrop-blur-xl'}
        >
          <div className={compact ? 'grid gap-2' : 'grid gap-2 sm:grid-cols-[0.78fr_1.22fr]'}>
            <div className="flex flex-col items-start gap-2 rounded-xl border border-border/70 bg-secondary/35 p-3.5">
              <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-background/70 text-muted-foreground">
                <ArrowRight className="size-4" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-medium">Discover</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Find the right tools for your server.</p>
              </div>
              <Link
                href="/commands"
                onClick={() => setIsOpen(false)}
                className="mt-auto inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Browse commands <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
            <nav aria-label="More Seiku pages" className="flex flex-col gap-1">
              {menuLinks.map(({ href, label, description, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setIsOpen(false)}
                  className="group/link flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-card text-muted-foreground transition-colors group-hover/link:text-primary">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-medium">{label}</span>
                    <span className="text-xs text-muted-foreground">{description}</span>
                  </span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
    </li>
  )
}

'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { motion } from 'motion/react'
import { cn } from '@/lib/utils'
import { DOCS_URL, SUPPORT_URL } from '@/lib/seiku-data'
import seikuIcon from '../Untitled.png'

const links = [
  { href: '/commands', label: 'commands', external: false },
  { href: '/status', label: 'status', external: false },
  ...(DOCS_URL ? [{ href: DOCS_URL, label: 'docs', external: true }] : []),
]

export function SiteNavbar() {
  const pathname = usePathname()

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6"
    >
      <nav aria-label="Main navigation" className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-2xl border border-white/[0.09] bg-background/85 px-3 shadow-[0_16px_50px_-38px_oklch(0.58_0.18_240_/_0.55),inset_0_1px_0_oklch(1_0_0_/_0.045)] backdrop-blur-2xl sm:gap-5 sm:px-5">
        <Link
          href="/"
          aria-label="Seiku home"
          className="group flex shrink-0 items-center gap-2.5"
        >
          <span className="relative block size-9 overflow-hidden rounded-full border border-primary/25 transition-transform duration-200 group-hover:scale-105">
            <Image
              src={seikuIcon}
              alt="Seiku bot icon"
              fill
              sizes="36px"
              className="object-cover"
              priority
            />
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.02em]">seiku</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          {links.map((link) => {
            const active = !link.external && pathname === link.href
            const className = cn(
              'relative rounded-full px-2.5 py-2 text-xs font-medium capitalize transition-colors duration-200 sm:px-3.5 sm:text-sm',
              active
                ? 'bg-secondary text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )
            return link.external ? (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
              >
                {link.label}
              </a>
            ) : (
              <Link key={link.href} href={link.href} className={className}>
                {link.label}
              </Link>
            )
          })}
        </div>

        {SUPPORT_URL && <a
          href={SUPPORT_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Join the support server on Discord"
          className="group flex h-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground shadow-[0_8px_24px_-12px_oklch(0.58_0.18_240_/_0.8)] transition-colors hover:bg-primary/90 sm:px-4 sm:text-sm"
        >
          <Image
            src="/discord-white.png"
            alt=""
            width={18}
            height={18}
            className="size-4"
          />
          <span className="hidden sm:inline">Discord support</span>
        </a>}
      </nav>
    </motion.header>
  )
}

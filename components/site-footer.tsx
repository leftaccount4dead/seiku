import Link from 'next/link'
import Image from 'next/image'
import { DOCS_URL, SUPPORT_URL } from '@/lib/seiku-data'
import seikuIcon from '../Untitled.png'

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-background/70">
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="relative block size-8 overflow-hidden rounded-lg border border-border/80">
              <Image
                src={seikuIcon}
                alt="Seiku bot icon"
                fill
                sizes="32px"
                className="object-cover"
              />
            </span>
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Seiku
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <Link
              href="/commands"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              commands
            </Link>
            <Link
              href="/status"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              status
            </Link>
            {DOCS_URL && <a
              href={DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              documentation
            </a>}
            {SUPPORT_URL && <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              support
            </a>}
          </div>
        </div>

        <p className="mt-7 border-t border-border/60 pt-5 text-xs text-muted-foreground/75">
          All product names, logos, and trademarks are property of their respective owners
        </p>
      </div>
    </footer>
  )
}

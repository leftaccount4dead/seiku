import Link from 'next/link'
import type { Metadata } from 'next'
import { connection } from 'next/server'
import { and, desc, eq, isNotNull, lte, or } from 'drizzle-orm'
import { ArrowRight, CalendarDays, Check, History } from 'lucide-react'
import { Footer } from '@/components/site/footer'
import { Navbar } from '@/components/site/navbar'
import { db } from '@/lib/db'
import { dashboardAnnouncements, siteAnnouncements } from '@/lib/db/schema'
import { getPublicSettings } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Update log',
  description: 'Announcements and recent Seiku website and product updates.',
}

type UpdateEntry = {
  id: string
  title: string
  body: string
  category: string
  publishedAt: Date
  details?: string[]
  href?: string
}

export default async function UpdatesPage() {
  await connection()
  const now = new Date()
  const [settings, announcements, dashboardPosts] = await Promise.all([
    getPublicSettings(),
    db
      .select()
      .from(siteAnnouncements)
      .orderBy(desc(siteAnnouncements.createdAt), desc(siteAnnouncements.id))
      .limit(100)
      .catch(() => []),
    db
      .select()
      .from(dashboardAnnouncements)
      .where(
        and(
          or(eq(dashboardAnnouncements.surface, 'site'), eq(dashboardAnnouncements.surface, 'both')),
          or(isNotNull(dashboardAnnouncements.publishedAt), lte(dashboardAnnouncements.scheduledFor, now)),
        ),
      )
      .orderBy(desc(dashboardAnnouncements.createdAt), desc(dashboardAnnouncements.id))
      .limit(100)
      .catch(() => []),
  ])

  const updates: UpdateEntry[] = [
    ...announcements.map((announcement) => ({
      id: `announcement-${announcement.id}`,
      title: announcement.title,
      body: announcement.body,
      category: announcement.category,
      publishedAt: announcement.createdAt,
    })),
    ...dashboardPosts.map((announcement) => ({
      id: `dashboard-announcement-${announcement.id}`,
      title: announcement.title,
      body: announcement.body,
      category: 'Announcement',
      publishedAt: announcement.publishedAt ?? announcement.scheduledFor ?? announcement.createdAt,
    })),
    {
      id: 'site-refresh',
      title: 'A little more room to explore',
      body: 'The home page has more breathing room, with new previews for server settings and activity logs. The music player stays right where it was.',
      category: 'Website',
      publishedAt: new Date('2026-11-30T00:00:00.000Z'),
      details: [
        'Find the embed builder, documentation, and update log from the More menu.',
        'See Seiku’s moderation, AutoMod, tickets, music, levels, and logging tools at a glance.',
      ],
      href: '/#features',
    },
  ].sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())

  return (
    <>
      <Navbar settings={settings} />
      <main className="relative min-h-[70vh]">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-4 py-16 sm:px-6 sm:py-20">
          <header className="flex max-w-2xl flex-col gap-4">
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary">
              <History className="size-3.5" aria-hidden />
              Update log
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">What&apos;s new with {settings.botName}.</h1>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Announcements and improvements from the people building Seiku, all in one place.
            </p>
          </header>

          <section aria-label="Recent updates" className="max-w-3xl">
            <ol className="flex flex-col gap-6">
              {updates.map((update, index) => (
                <li key={update.id}>
                  <article className="rounded-2xl border border-border bg-card/50 p-5 sm:p-7">
                    <header className="flex flex-col gap-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <CalendarDays className="size-3.5 text-primary" aria-hidden />
                        <time dateTime={update.publishedAt.toISOString()}>
                          {new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(update.publishedAt)}
                        </time>
                        <span className="rounded-full border border-border px-2 py-0.5">{update.category}</span>
                        {index === 0 && <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">Latest</span>}
                      </div>
                      <div className="flex flex-col gap-2">
                        <h2 className="text-xl font-semibold tracking-tight">{update.title}</h2>
                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{update.body}</p>
                      </div>
                    </header>
                    {update.details && (
                      <ul className="mt-6 flex flex-col gap-3 border-t border-border pt-5 text-sm text-muted-foreground">
                        {update.details.map((detail) => (
                          <li key={detail} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {update.href && (
                      <Link href={update.href} className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        Explore the features <ArrowRight className="size-4" aria-hidden />
                      </Link>
                    )}
                  </article>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </main>
      <Footer settings={settings} />
    </>
  )
}

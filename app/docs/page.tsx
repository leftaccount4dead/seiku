import type { Metadata } from 'next'
import { connection } from 'next/server'
import { DocsOverview } from '@/components/docs/docs-overview'
import { Footer } from '@/components/site/footer'
import { Navbar } from '@/components/site/navbar'
import { getCommands, getPublicSettings } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Documentation',
  description: 'Explore Seiku command documentation, server tools, and release notes.',
}

export default async function DocsPage() {
  await connection()
  const [settings, commands] = await Promise.all([getPublicSettings(), getCommands()])
  const categoryCounts = Array.from(
    commands.reduce((counts, command) => counts.set(command.category, (counts.get(command.category) ?? 0) + 1), new Map<string, number>()),
    ([name, count]) => ({ name, count }),
  ).sort((left, right) => right.count - left.count || left.name.localeCompare(right.name))

  return (
    <>
      <Navbar settings={settings} />
      <DocsOverview
        prefix={settings.prefix}
        commandCount={commands.length}
        categoryCounts={categoryCounts}
      />
      <Footer settings={settings} />
    </>
  )
}

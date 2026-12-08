import { connection } from 'next/server'
import { Navbar } from '@/components/site/navbar'
import { Hero } from '@/components/site/hero'
import { Features } from '@/components/site/features'
import { CommandShelf } from '@/components/site/command-shelf'
import { Cta } from '@/components/site/cta'
import { Footer } from '@/components/site/footer'
import { getCommands, getPublicSettings, getPublicStats } from '@/lib/site'

export default async function HomePage() {
  await connection()
  const [settings, stats, commands] = await Promise.all([
    getPublicSettings(),
    getPublicStats(),
    getCommands(),
  ])

  return (
    <>
      <Navbar settings={settings} />
      <main>
        <Hero settings={settings} stats={stats} />
        <Features botName={settings.botName} />
        <CommandShelf commands={commands} prefix={settings.prefix} />
        <Cta settings={settings} commandCount={stats.commandCount} />
      </main>
      <Footer settings={settings} />
    </>
  )
}

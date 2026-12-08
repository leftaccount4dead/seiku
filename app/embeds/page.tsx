import type { Metadata } from 'next'
import { connection } from 'next/server'
import { EmbedPlayground } from '@/components/site/embed-playground'
import { Footer } from '@/components/site/footer'
import { Navbar } from '@/components/site/navbar'
import { getPublicSettings } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Embed builder',
  description: 'Design a Discord embed, preview it live, and copy the JSON payload for your bot.',
}

export default async function EmbedBuilderPage() {
  await connection()
  const settings = await getPublicSettings()

  return (
    <>
      <Navbar settings={settings} />
      <main className="relative min-h-[70vh]">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <EmbedPlayground />
      </main>
      <Footer settings={settings} />
    </>
  )
}

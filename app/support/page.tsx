import { redirect } from 'next/navigation'
import Link from 'next/link'
import { SUPPORT_URL } from '@/lib/seiku-data'
import { SiteNavbar } from '@/components/site-navbar'

export default function SupportPage() {
  if (SUPPORT_URL) redirect(SUPPORT_URL)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteNavbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-28 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Seiku support</h1>
        <p className="mt-2 text-sm text-muted-foreground">The Seiku support URL has not been configured yet.</p>
        <Link href="/" className="mt-6 text-sm text-primary hover:underline">Back to Seiku</Link>
      </main>
    </div>
  )
}

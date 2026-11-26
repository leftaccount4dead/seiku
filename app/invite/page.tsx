import { redirect } from 'next/navigation'
import Link from 'next/link'
import { INVITE_URL } from '@/lib/seiku-data'
import { SiteNavbar } from '@/components/site-navbar'

export default function InvitePage() {
  if (INVITE_URL) redirect(INVITE_URL)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteNavbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-28 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Invite Seiku</h1>
        <p className="mt-2 text-sm text-muted-foreground">The Seiku invite URL has not been configured yet.</p>
        <Link href="/commands" className="mt-6 text-sm text-primary hover:underline">Browse commands</Link>
      </main>
    </div>
  )
}

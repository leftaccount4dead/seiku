import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/dashboard/login-form'
import { getDashboardActor } from '@/lib/dashboard'
import { db } from '@/lib/db'
import { siteSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const metadata: Metadata = {
  title: 'Staff sign in',
  robots: { index: false, follow: false },
}

export default async function StaffLoginPage() {
  const actor = await getDashboardActor().catch(() => null)
  if (actor) redirect(actor.isOwner ? '/owner' : '/staff')

  const [settings] = await db
    .select({ supportServerUrl: siteSettings.supportServerUrl })
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1)
    .catch(() => [])

  return <LoginForm mode="staff" supportUrl={settings?.supportServerUrl || 'https://discord.gg/UCc8HJgU8R'} />
}

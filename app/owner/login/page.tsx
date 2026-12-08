import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/dashboard/login-form'
import { getDashboardActor } from '@/lib/dashboard'

export const metadata: Metadata = {
  title: 'Owner sign in',
  robots: { index: false, follow: false },
}

export default async function OwnerLoginPage() {
  const actor = await getDashboardActor().catch(() => null)
  if (actor) redirect(actor.isOwner ? '/owner' : '/staff')
  return <LoginForm mode="owner" />
}

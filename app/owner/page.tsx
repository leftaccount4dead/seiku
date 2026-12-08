import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { getDashboardActor, getDashboardSnapshot, seedDashboardRoles } from '@/lib/dashboard'

export const metadata: Metadata = { title: 'Owner dashboard' }

export default async function OwnerDashboardPage() {
  const actor = await getDashboardActor()
  if (!actor) redirect('/owner/login')
  if (!actor.isOwner) redirect('/staff')

  await seedDashboardRoles()
  const data = await getDashboardSnapshot(actor)
  return <DashboardShell mode="owner" actor={actor} data={data} />
}

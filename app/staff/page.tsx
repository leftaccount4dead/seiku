import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { getDashboardActor, getDashboardSnapshot, seedDashboardRoles } from '@/lib/dashboard'

export const metadata: Metadata = { title: 'Staff dashboard' }

export default async function StaffDashboardPage() {
  const actor = await getDashboardActor()
  if (!actor) redirect('/login')
  if (actor.isOwner) redirect('/owner')

  await seedDashboardRoles()
  const data = await getDashboardSnapshot(actor)
  if (actor.permissions.length === 0) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
        <section className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-center">
          <h1 className="text-lg font-semibold">Access not set up</h1>
          <p className="mt-2 text-sm text-muted-foreground">Ask an owner to assign a role with dashboard access.</p>
        </section>
      </main>
    )
  }
  return <DashboardShell mode="staff" actor={actor} data={data} />
}

import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

export const metadata: Metadata = {
  title: 'Unavailable',
  robots: { index: false, follow: false },
}

export default function ServerDashboardPage() {
  redirect('/')
}

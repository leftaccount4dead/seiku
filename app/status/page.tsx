import type { Metadata } from 'next'
import { SiteNavbar } from '@/components/site-navbar'
import { SiteFooter } from '@/components/site-footer'
import { StatusBoard } from './status-board'

export const metadata: Metadata = {
  title: 'Seiku status',
  description: 'Live status for Seiku',
}

export default function StatusPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNavbar />

      <main className="page-enter mx-auto w-full max-w-7xl flex-1 px-5 pb-16 pt-28 sm:px-8 sm:pt-32">
        <StatusBoard />
      </main>

      <SiteFooter />
    </div>
  )
}
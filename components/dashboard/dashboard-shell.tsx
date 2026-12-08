'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { useRouter } from 'next/navigation'
import {
  Activity,
  Bot,
  Command,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Settings2,
  ShieldAlert,
  Sparkles,
  UsersRound,
  Wrench,
} from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import type { DashboardActor, DashboardSnapshot } from '@/lib/dashboard'
import type { DashboardPermission } from '@/lib/dashboard-permissions'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import type { DashboardMutate } from '@/components/dashboard/dashboard-management-sections'
import {
  AnnouncementsSection,
  BlacklistSection,
  BotControlsSection,
  CommandsSection,
  PremiumSection,
  RolesSection,
  SiteSettingsSection,
  TeamSection,
} from '@/components/dashboard/dashboard-management-sections'
import { AuditSection, OverviewSection, ServersSection } from '@/components/dashboard/dashboard-overview'

type SectionKey = 'overview' | 'team' | 'roles' | 'servers' | 'blacklist' | 'premium' | 'commands' | 'announcements' | 'audit' | 'bot' | 'settings'
type NavItem = { key: SectionKey; label: string; permission?: DashboardPermission; ownerOnly?: boolean; icon: typeof LayoutDashboard; description: string }

const navItems: NavItem[] = [
  { key: 'overview', label: 'Overview', permission: 'overview.read', icon: LayoutDashboard, description: 'A live view of staff, server, and command activity.' },
  { key: 'team', label: 'Team', ownerOnly: true, icon: UsersRound, description: 'Create staff accounts and manage their access.' },
  { key: 'roles', label: 'Roles', ownerOnly: true, icon: Wrench, description: 'Define what each staff role can access.' },
  { key: 'servers', label: 'Servers', permission: 'servers.read', icon: Bot, description: 'Review the servers synced from the bot.' },
  { key: 'blacklist', label: 'Blacklist', permission: 'blacklist.manage', icon: ShieldAlert, description: 'Manage global user and server restrictions.' },
  { key: 'premium', label: 'Premium', permission: 'premium.manage', icon: Sparkles, description: 'Grant and revoke premium access.' },
  { key: 'commands', label: 'Commands', permission: 'commands.manage', icon: Command, description: 'Review command definitions and desired states.' },
  { key: 'announcements', label: 'Announcements', permission: 'announcements.manage', icon: Megaphone, description: 'Publish or schedule updates.' },
  { key: 'audit', label: 'Audit log', permission: 'audit.read', icon: Activity, description: 'Review recent dashboard changes.' },
  { key: 'bot', label: 'Bot controls', permission: 'bot.manage', icon: Settings2, description: 'Set bot availability and maintenance flags.' },
  { key: 'settings', label: 'Site settings', ownerOnly: true, icon: Wrench, description: 'Update the public site details and links.' },
]

function canSee(item: NavItem, mode: 'owner' | 'staff', actor: DashboardActor) {
  if (item.ownerOnly) return mode === 'owner' && actor.isOwner
  return !item.permission || actor.isOwner || actor.permissions.includes(item.permission)
}

export function DashboardShell({ mode, actor, data: initialData }: { mode: 'owner' | 'staff'; actor: DashboardActor; data: DashboardSnapshot }) {
  const router = useRouter()
  const { data: liveDashboard, mutate: refreshDashboard } = useSWR<{ data: DashboardSnapshot }>(
    '/api/dashboard',
    async (url: string) => {
      const response = await fetch(url, { cache: 'no-store' })
      if (!response.ok) throw new Error('Dashboard data is unavailable.')
      return response.json() as Promise<{ data: DashboardSnapshot }>
    },
    {
      fallbackData: { data: initialData },
      refreshInterval: 60_000,
      revalidateOnFocus: true,
    },
  )
  const data = liveDashboard?.data ?? initialData
  const [requestedSection, setRequestedSection] = useState<SectionKey>('overview')
  const [notice, setNotice] = useState('')
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const visibleItems = navItems.filter((item) => canSee(item, mode, actor))
  const activeItem = visibleItems.find((item) => item.key === requestedSection) ?? visibleItems[0]

  async function mutate(action: string, payload: Record<string, unknown> = {}) {
    if (isSaving) return false
    setIsSaving(true)
    setNotice('')
    try {
      const response = await fetch('/api/dashboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...payload }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(typeof result.message === 'string' ? result.message : 'The change could not be saved.')
      setNotice('Saved.')
      await refreshDashboard()
      router.refresh()
      return true
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The change could not be saved.')
      return false
    } finally {
      setIsSaving(false)
    }
  }

  async function signOut() {
    if (isSigningOut) return
    setIsSigningOut(true)
    await authClient.signOut()
    router.replace(mode === 'owner' ? '/owner/login' : '/login')
    router.refresh()
  }

  if (!activeItem) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
        <p className="text-sm text-muted-foreground">No dashboard sections are available for this role.</p>
      </main>
    )
  }

  function renderSection() {
    switch (activeItem.key) {
      case 'overview': return <OverviewSection data={data} />
      case 'team': return <TeamSection data={data} mutate={mutate} />
      case 'roles': return <RolesSection data={data} mutate={mutate} />
      case 'servers': return <ServersSection servers={data.servers} />
      case 'blacklist': return <BlacklistSection data={data} mutate={mutate} />
      case 'premium': return <PremiumSection data={data} mutate={mutate} />
      case 'commands': return <CommandsSection data={data} mutate={mutate} />
      case 'announcements': return <AnnouncementsSection data={data} mutate={mutate} />
      case 'audit': return <AuditSection rows={data.audit} />
      case 'bot': return <BotControlsSection data={data} mutate={mutate} />
      case 'settings': return <SiteSettingsSection data={data} mutate={mutate} />
    }
  }

  const navigation = (compact = false) => (
    <nav aria-label={compact ? 'Dashboard sections' : 'Primary dashboard navigation'} className={compact ? 'flex min-w-max gap-1' : 'flex flex-col gap-1'}>
      {visibleItems.map(({ key, label, icon: Icon }) => (
        <Button
          key={key}
          type="button"
          variant={activeItem.key === key ? 'secondary' : 'ghost'}
          className={compact ? 'shrink-0 justify-start' : 'w-full justify-start'}
          aria-current={activeItem.key === key ? 'page' : undefined}
          onClick={() => setRequestedSection(key)}
        >
          <Icon data-icon="inline-start" aria-hidden />
          {label}
        </Button>
      ))}
    </nav>
  )

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-16 items-center gap-3 px-5">
          <span aria-hidden className="flex size-8 items-center justify-center rounded-lg border border-sidebar-border bg-sidebar-accent text-sm font-semibold">S</span>
          <div className="flex flex-col"><span className="text-sm font-semibold">Seiku</span><span className="text-xs text-muted-foreground">Control room</span></div>
        </div>
        <Separator />
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-5">
          <p className="px-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Workspace</p>
          {navigation()}
        </div>
        <div className="border-t border-sidebar-border p-4">
          <div className="mb-3 flex items-center gap-3">
            <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full border border-sidebar-border bg-sidebar-accent text-sm font-medium">{actor.username.slice(0, 1).toUpperCase()}</span>
            <div className="min-w-0"><p className="truncate text-sm font-medium">{actor.name}</p><p className="truncate text-xs text-muted-foreground">@{actor.username}</p></div>
          </div>
          <Button type="button" variant="ghost" className="w-full justify-start" onClick={signOut} disabled={isSigningOut}>
            <LogOut data-icon="inline-start" aria-hidden />{isSigningOut ? 'Signing out…' : 'Sign out'}
          </Button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border/80 bg-background/90 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span aria-hidden className="flex size-8 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-semibold lg:hidden">S</span>
              <div className="min-w-0"><p className="truncate text-sm font-semibold">{mode === 'owner' ? 'Owner dashboard' : 'Staff dashboard'}</p><p className="hidden text-xs text-muted-foreground sm:block">Seiku operations</p></div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Badge variant="outline">{actor.isOwner ? 'Permanent owner' : actor.roleKey}</Badge>
              <Button type="button" variant="ghost" size="icon" aria-label="Sign out" onClick={signOut} disabled={isSigningOut} className="lg:hidden"><LogOut aria-hidden /></Button>
              <Button type="button" variant="outline" size="sm" onClick={signOut} disabled={isSigningOut} className="hidden lg:inline-flex">Sign out</Button>
            </div>
          </div>
          <div className="overflow-x-auto border-t border-border/60 px-3 py-2 lg:hidden">{navigation(true)}</div>
        </header>

        <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{mode === 'owner' ? 'Owner workspace' : 'Staff workspace'}</p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{activeItem.label}</h1>
              <p className="max-w-2xl text-sm text-muted-foreground">{activeItem.description}</p>
            </div>
            {isSaving && <span className="text-xs text-muted-foreground" aria-live="polite">Saving…</span>}
          </div>
          {notice && <p role="status" className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground">{notice}</p>}
          {renderSection()}
        </main>
      </div>
    </div>
  )
}

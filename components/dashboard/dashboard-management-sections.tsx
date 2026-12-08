'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { Check, Pencil, Plus, Trash2 } from 'lucide-react'
import type { DashboardSnapshot } from '@/lib/dashboard'
import { DASHBOARD_PERMISSIONS, permissionLabels, type DashboardPermission } from '@/lib/dashboard-permissions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'

export type DashboardMutate = (action: string, payload?: Record<string, unknown>) => Promise<boolean>
type Snapshot = DashboardSnapshot
type RoleRow = Snapshot['roles'][number]

function SelectField({ id, label, name, defaultValue, children }: { id: string; label: string; name: string; defaultValue?: string; children: ReactNode }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <select id={id} name={name} defaultValue={defaultValue} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {children}
      </select>
    </Field>
  )
}

function SectionCard({ title, description, children, action }: { title: string; description?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <Card className="border-border/80 bg-card">
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function PermissionPicker({ selected, onChange }: { selected: string[]; onChange: (next: string[]) => void }) {
  function toggle(permission: DashboardPermission, checked: boolean) {
    onChange(checked ? [...new Set([...selected, permission])] : selected.filter((item) => item !== permission))
  }

  return (
    <FieldSet className="gap-3">
      <FieldLegend variant="label">Custom permissions</FieldLegend>
      <FieldGroup className="grid gap-2 sm:grid-cols-2">
        {DASHBOARD_PERMISSIONS.map((permission) => {
          const id = `permission-${permission}`
          return (
            <Field key={permission} orientation="horizontal" className="items-center justify-between rounded-lg border border-border px-3 py-2.5">
              <FieldLabel htmlFor={id}>{permissionLabels[permission]}</FieldLabel>
              <input
                id={id}
                type="checkbox"
                checked={selected.includes(permission)}
                onChange={(event) => toggle(permission, event.target.checked)}
                className="size-4 accent-primary"
              />
            </Field>
          )
        })}
      </FieldGroup>
    </FieldSet>
  )
}

export function TeamSection({ data, mutate }: { data: Snapshot; mutate: DashboardMutate }) {
  async function createStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const saved = await mutate('create-staff', {
      username: values.get('username'),
      name: values.get('name'),
      password: values.get('password'),
      roleKey: values.get('roleKey'),
    })
    if (saved) form.reset()
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <SectionCard title="Add staff" description="Create a username and password, then assign a role.">
        {data.roles.length ? (
          <form onSubmit={createStaff} className="flex flex-col gap-4">
            <FieldGroup>
              <Field><FieldLabel htmlFor="staff-username">Username</FieldLabel><Input id="staff-username" name="username" autoComplete="off" minLength={3} maxLength={30} required /></Field>
              <Field><FieldLabel htmlFor="staff-name">Display name</FieldLabel><Input id="staff-name" name="name" maxLength={60} required /></Field>
              <Field><FieldLabel htmlFor="staff-password">Temporary password</FieldLabel><Input id="staff-password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={256} required /><p className="text-xs text-muted-foreground">At least 12 characters. The password is hashed by the auth service.</p></Field>
              <SelectField id="staff-role" label="Role" name="roleKey" defaultValue={data.roles[0]?.key}>
                {data.roles.map((role) => <option key={role.key} value={role.key}>{role.name}</option>)}
              </SelectField>
            </FieldGroup>
            <Button type="submit"><Plus data-icon="inline-start" aria-hidden />Create staff account</Button>
          </form>
        ) : <p className="text-sm text-muted-foreground">Create a role before adding staff.</p>}
      </SectionCard>

      <SectionCard title="Team" description="Owner accounts are permanent and cannot be removed or demoted.">
        <Table>
          <TableHeader><TableRow><TableHead>Member</TableHead><TableHead>Role</TableHead><TableHead className="text-right">Access</TableHead></TableRow></TableHeader>
          <TableBody>
            {data.staff.length ? data.staff.map((member) => (
              <TableRow key={member.id}>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">{member.name}</span>
                    <span className="text-xs text-muted-foreground">@{member.username}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {member.isPermanentOwner ? (
                    <Badge variant="outline">Permanent owner</Badge>
                  ) : (
                    <select
                      aria-label={`Role for ${member.username}`}
                      value={member.role}
                      onChange={(event) => mutate('set-staff-role', { userId: member.id, roleKey: event.target.value })}
                      className="h-8 max-w-40 rounded-md border border-input bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {data.roles.map((role) => <option key={role.key} value={role.key}>{role.name}</option>)}
                    </select>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {member.isPermanentOwner ? (
                    <span className="text-xs text-muted-foreground">Protected</span>
                  ) : (
                    <Button type="button" size="sm" variant="ghost" aria-label={`Remove ${member.username}`} onClick={() => {
                      if (window.confirm(`Remove ${member.username} from staff?`)) void mutate('remove-staff', { userId: member.id })
                    }}>
                      <Trash2 data-icon="inline-start" aria-hidden />Remove
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )) : <TableRow><TableCell colSpan={3} className="h-24 text-center text-muted-foreground">No staff accounts yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </SectionCard>
    </div>
  )
}

export function RolesSection({ data, mutate }: { data: Snapshot; mutate: DashboardMutate }) {
  const [editingRole, setEditingRole] = useState<RoleRow | null>(null)
  const [permissions, setPermissions] = useState<string[]>(['overview.read'])
  const [isSaving, setIsSaving] = useState(false)

  function selectRole(role: RoleRow) {
    setEditingRole(role)
    setPermissions(role.permissions)
  }

  async function saveRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    setIsSaving(true)
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const payload = {
      roleKey: editingRole?.key ?? String(form.get('roleKey') ?? '').trim(),
      name: String(form.get('name') ?? '').trim(),
      description: String(form.get('description') ?? '').trim(),
      permissions,
    }
    const saved = await mutate(editingRole ? 'update-role' : 'create-role', payload)
    if (saved) {
      setEditingRole(null)
      setPermissions(['overview.read'])
      formElement.reset()
    }
    setIsSaving(false)
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <SectionCard title={editingRole ? `Edit ${editingRole.name}` : 'Create a role'} description="Permissions are checked again on every server request.">
        <form key={editingRole?.key ?? 'new-role'} onSubmit={saveRole} className="flex flex-col gap-4">
          <FieldGroup>
            <Field><FieldLabel htmlFor="role-key">Role key</FieldLabel><Input id="role-key" name="roleKey" defaultValue={editingRole?.key ?? ''} placeholder="moderator" pattern="[a-z][a-z0-9_-]{1,31}" minLength={2} maxLength={32} required disabled={Boolean(editingRole)} /></Field>
            <Field><FieldLabel htmlFor="role-name">Name</FieldLabel><Input id="role-name" name="name" defaultValue={editingRole?.name ?? ''} maxLength={48} required /></Field>
            <Field><FieldLabel htmlFor="role-description">Description</FieldLabel><Textarea id="role-description" name="description" defaultValue={editingRole?.description ?? ''} maxLength={180} rows={2} /></Field>
          </FieldGroup>
          <Separator />
          <PermissionPicker selected={permissions} onChange={setPermissions} />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : editingRole ? 'Save role' : 'Create role'}</Button>
            {editingRole && <Button type="button" variant="outline" onClick={() => { setEditingRole(null); setPermissions(['overview.read']) }}>Cancel</Button>}
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Roles" description="Select a role to change its permission set.">
        <div className="flex flex-col divide-y divide-border">
          {data.roles.length ? data.roles.map((role) => (
            <div key={role.key} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2"><span className="font-medium">{role.name}</span><Badge variant="outline">{role.key}</Badge>{role.isSystem && <Badge variant="secondary">Default</Badge>}</div>
                <p className="max-w-xl text-xs text-muted-foreground">{role.description || 'No description'} · {role.permissions.length} permissions</p>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => selectRole(role)}><Pencil data-icon="inline-start" aria-hidden />Edit</Button>
            </div>
          )) : <p className="py-4 text-sm text-muted-foreground">No roles have been created.</p>}
        </div>
      </SectionCard>
    </div>
  )
}

export function BlacklistSection({ data, mutate }: { data: Snapshot; mutate: DashboardMutate }) {
  async function addEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const saved = await mutate('add-blacklist', { targetType: values.get('targetType'), targetId: values.get('targetId'), reason: values.get('reason') })
    if (saved) form.reset()
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Add to blacklist" description="Record a global user or server restriction.">
        <form onSubmit={addEntry} className="grid gap-4 md:grid-cols-[0.6fr_1fr_1.4fr_auto] md:items-end">
          <FieldGroup className="contents">
            <SelectField id="blacklist-type" label="Type" name="targetType" defaultValue="user"><option value="user">User</option><option value="server">Server</option></SelectField>
            <Field><FieldLabel htmlFor="blacklist-target">User or server ID</FieldLabel><Input id="blacklist-target" name="targetId" maxLength={128} required /></Field>
            <Field><FieldLabel htmlFor="blacklist-reason">Reason</FieldLabel><Input id="blacklist-reason" name="reason" maxLength={300} required /></Field>
          </FieldGroup>
          <Button type="submit">Add entry</Button>
        </form>
      </SectionCard>
      <SectionCard title="Active entries" description={`${data.blacklist.length} active record${data.blacklist.length === 1 ? '' : 's'}`}>
        <Table><TableHeader><TableRow><TableHead>Target</TableHead><TableHead>Reason</TableHead><TableHead>Added by</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
          <TableBody>{data.blacklist.length ? data.blacklist.map((entry) => (
            <TableRow key={entry.id}><TableCell><div className="flex flex-col gap-1"><Badge variant="outline" className="w-fit">{entry.targetType}</Badge><span className="font-mono text-xs">{entry.targetId}</span></div></TableCell><TableCell className="max-w-72 truncate">{entry.reason}</TableCell><TableCell>{entry.createdBy}</TableCell><TableCell className="text-right"><Button type="button" size="sm" variant="outline" onClick={() => mutate('revoke-blacklist', { id: entry.id })}>Revoke</Button></TableCell></TableRow>
          )) : <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No active blacklist entries.</TableCell></TableRow>}</TableBody>
        </Table>
      </SectionCard>
    </div>
  )
}

export function PremiumSection({ data, mutate }: { data: Snapshot; mutate: DashboardMutate }) {
  async function grant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const saved = await mutate('grant-premium', { targetType: values.get('targetType'), targetId: values.get('targetId'), expiresAt: values.get('expiresAt'), reason: values.get('reason') })
    if (saved) form.reset()
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Grant premium" description="Grant premium to a user or server. Leave expiry blank for a permanent grant.">
        <form onSubmit={grant} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 xl:items-end">
          <FieldGroup className="contents">
            <SelectField id="premium-type" label="Type" name="targetType" defaultValue="user"><option value="user">User</option><option value="server">Server</option></SelectField>
            <Field><FieldLabel htmlFor="premium-target">User or server ID</FieldLabel><Input id="premium-target" name="targetId" maxLength={128} required /></Field>
            <Field><FieldLabel htmlFor="premium-expiry">Expiry</FieldLabel><Input id="premium-expiry" name="expiresAt" type="datetime-local" /></Field>
            <Field><FieldLabel htmlFor="premium-reason">Reason</FieldLabel><Input id="premium-reason" name="reason" maxLength={300} /></Field>
          </FieldGroup>
          <div className="md:col-span-2 xl:col-span-4"><Button type="submit">Grant premium</Button></div>
        </form>
      </SectionCard>
      <SectionCard title="Active grants" description="Expired and revoked grants are kept out of this list.">
        <Table><TableHeader><TableRow><TableHead>Target</TableHead><TableHead>Reason</TableHead><TableHead>Expiry</TableHead><TableHead>Granted by</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
          <TableBody>{data.premium.length ? data.premium.map((grant) => (
            <TableRow key={grant.id}><TableCell><div className="flex flex-col gap-1"><Badge variant="outline" className="w-fit">{grant.targetType}</Badge><span className="font-mono text-xs">{grant.targetId}</span></div></TableCell><TableCell>{grant.reason || '—'}</TableCell><TableCell>{grant.expiresAt ? new Date(grant.expiresAt).toLocaleDateString() : 'Never'}</TableCell><TableCell>{grant.grantedBy}</TableCell><TableCell className="text-right"><Button type="button" size="sm" variant="outline" onClick={() => mutate('revoke-premium', { id: grant.id })}>Revoke</Button></TableCell></TableRow>
          )) : <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No active premium grants.</TableCell></TableRow>}</TableBody>
        </Table>
      </SectionCard>
    </div>
  )
}

export function CommandsSection({ data, mutate }: { data: Snapshot; mutate: DashboardMutate }) {
  return (
    <SectionCard title="Command toggles" description="Save the desired command state. The bot runtime must read these settings to enforce them in Discord.">
      <Table><TableHeader><TableRow><TableHead>Command</TableHead><TableHead>Category</TableHead><TableHead>Description</TableHead><TableHead className="text-right">Enabled</TableHead></TableRow></TableHeader>
        <TableBody>{data.commands.length ? data.commands.map((command) => (
          <TableRow key={command.name}><TableCell className="font-mono">/{command.name}</TableCell><TableCell><Badge variant="outline">{command.category}</Badge></TableCell><TableCell className="max-w-80 truncate text-muted-foreground">{command.description}</TableCell><TableCell className="text-right"><Switch aria-label={`${command.name} enabled`} checked={command.enabled} onCheckedChange={(enabled) => mutate('toggle-command', { commandName: command.name, enabled })} /></TableCell></TableRow>
        )) : <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No command definitions are available.</TableCell></TableRow>}</TableBody>
      </Table>
    </SectionCard>
  )
}

export function AnnouncementsSection({ data, mutate }: { data: Snapshot; mutate: DashboardMutate }) {
  async function createAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const scheduledFor = values.get('scheduledFor')
    const saved = await mutate('create-announcement', {
      title: values.get('title'),
      body: values.get('body'),
      surface: values.get('surface'),
      scheduledFor: scheduledFor || '',
    })
    if (saved) form.reset()
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="New announcement" description="Published site announcements appear in the existing update log.">
        <form onSubmit={createAnnouncement} className="grid gap-4 md:grid-cols-2">
          <FieldGroup className="contents">
            <Field><FieldLabel htmlFor="announcement-title">Title</FieldLabel><Input id="announcement-title" name="title" maxLength={100} required /></Field>
            <SelectField id="announcement-surface" label="Show on" name="surface" defaultValue="both"><option value="site">Update log</option><option value="status">Status</option><option value="both">Both</option></SelectField>
            <Field className="md:col-span-2"><FieldLabel htmlFor="announcement-body">Message</FieldLabel><Textarea id="announcement-body" name="body" maxLength={1500} rows={4} required /></Field>
            <Field><FieldLabel htmlFor="announcement-schedule">Schedule (optional)</FieldLabel><Input id="announcement-schedule" name="scheduledFor" type="datetime-local" /></Field>
          </FieldGroup>
          <div className="flex items-end"><Button type="submit">Publish announcement</Button></div>
        </form>
      </SectionCard>
      <SectionCard title="Announcements" description="Scheduled and published posts.">
        <div className="flex flex-col divide-y divide-border">
          {data.announcements.length ? data.announcements.map((announcement) => (
            <article key={announcement.id} className="flex flex-wrap items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2"><h3 className="font-medium">{announcement.title}</h3><Badge variant="outline">{announcement.surface}</Badge><Badge variant={announcement.publishedAt ? 'secondary' : 'outline'}>{announcement.publishedAt ? 'Published' : 'Scheduled'}</Badge></div>
                <p className="max-w-3xl whitespace-pre-wrap text-sm text-muted-foreground">{announcement.body}</p>
                <p className="text-xs text-muted-foreground">{announcement.scheduledFor ? `Scheduled ${new Date(announcement.scheduledFor).toLocaleString()}` : `Created ${announcement.createdAt ? new Date(announcement.createdAt).toLocaleString() : '—'}`} · {announcement.createdBy}</p>
              </div>
              <Button type="button" size="sm" variant="ghost" aria-label={`Delete ${announcement.title}`} onClick={() => mutate('delete-announcement', { id: announcement.id })}><Trash2 data-icon="inline-start" aria-hidden />Delete</Button>
            </article>
          )) : <p className="py-4 text-sm text-muted-foreground">No announcements yet.</p>}
        </div>
      </SectionCard>
    </div>
  )
}

export function BotControlsSection({ data, mutate }: { data: Snapshot; mutate: DashboardMutate }) {
  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Bot controls" description="These saved flags are ready for the bot runner to consume; this website does not host the Discord bot process.">
        <div className="flex flex-col divide-y divide-border">
          <div className="flex items-center justify-between gap-5 py-4 first:pt-0">
            <div className="flex flex-col gap-1"><p className="font-medium">Bot enabled</p><p className="text-sm text-muted-foreground">Desired availability state for the bot runner.</p></div>
            <Switch aria-label="Bot enabled" checked={data.controls.enabled} onCheckedChange={(enabled) => mutate('set-bot-control', { key: 'enabled', enabled })} />
          </div>
          <div className="flex items-center justify-between gap-5 py-4 last:pb-0">
            <div className="flex flex-col gap-1"><p className="font-medium">Maintenance mode</p><p className="text-sm text-muted-foreground">Saved as a global maintenance flag.</p></div>
            <Switch aria-label="Maintenance mode" checked={data.controls.maintenance} onCheckedChange={(enabled) => mutate('set-bot-control', { key: 'maintenance', enabled })} />
          </div>
        </div>
      </SectionCard>
    </div>
  )
}

export function SiteSettingsSection({ data, mutate }: { data: Snapshot; mutate: DashboardMutate }) {
  const [settings, setSettings] = useState(data.siteSettings)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const saved = await mutate('update-site-settings', settings)
    if (saved) setSettings((current) => ({ ...current }))
  }

  function change(key: keyof typeof settings, value: string) {
    setSettings((current) => ({ ...current, [key]: value }))
  }

  return (
    <SectionCard title="Site settings" description="Update public name, copy, invite, support link, and command prefix.">
      <form onSubmit={save} className="flex max-w-3xl flex-col gap-5">
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field><FieldLabel htmlFor="site-bot-name">Bot name</FieldLabel><Input id="site-bot-name" value={settings.botName} onChange={(event) => change('botName', event.target.value)} maxLength={48} required /></Field>
          <Field><FieldLabel htmlFor="site-prefix">Command prefix</FieldLabel><Input id="site-prefix" value={settings.prefix} onChange={(event) => change('prefix', event.target.value)} maxLength={8} required /></Field>
          <Field className="sm:col-span-2"><FieldLabel htmlFor="site-tagline">Tagline</FieldLabel><Input id="site-tagline" value={settings.tagline} onChange={(event) => change('tagline', event.target.value)} maxLength={160} required /></Field>
          <Field><FieldLabel htmlFor="site-invite">Bot invite URL</FieldLabel><Input id="site-invite" type="url" value={settings.botInviteUrl} onChange={(event) => change('botInviteUrl', event.target.value)} placeholder="https://discord.com/..." /></Field>
          <Field><FieldLabel htmlFor="site-support">Support server URL</FieldLabel><Input id="site-support" type="url" value={settings.supportServerUrl} onChange={(event) => change('supportServerUrl', event.target.value)} required /></Field>
        </FieldGroup>
        <Button type="submit"><Check data-icon="inline-start" aria-hidden />Save settings</Button>
      </form>
    </SectionCard>
  )
}

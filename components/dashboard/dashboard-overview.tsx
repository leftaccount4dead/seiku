import { Activity, Bot, Command, ShieldAlert, Sparkles, UsersRound } from 'lucide-react'
import type { DashboardSnapshot } from '@/lib/dashboard'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const dateTime = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' })
const number = new Intl.NumberFormat('en')

type ServerRow = DashboardSnapshot['servers'][number]
type AuditRow = DashboardSnapshot['audit'][number]

function formatDate(value: string | null) {
  return value ? dateTime.format(new Date(value)) : '—'
}

function MetricCard({ label, value, icon: Icon, hint }: { label: string; value: number; icon: typeof Bot; hint: string }) {
  return (
    <Card size="sm" className="border-border/80 bg-card">
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <CardDescription>{label}</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums">{number.format(value)}</CardTitle>
        </div>
        <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-secondary text-muted-foreground" aria-hidden>
          <Icon className="size-4" />
        </span>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  )
}

function ServerTable({ servers, compact = false }: { servers: ServerRow[]; compact?: boolean }) {
  const rows = compact ? servers.slice(0, 5) : servers
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Server</TableHead>
          <TableHead>Members</TableHead>
          <TableHead>Source</TableHead>
          <TableHead className="text-right">Updated</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length ? rows.map((server) => (
          <TableRow key={server.id}>
            <TableCell className="max-w-56 truncate font-medium">{server.name}</TableCell>
            <TableCell className="tabular-nums">{number.format(server.members)}</TableCell>
            <TableCell>
              <Badge variant={server.source === 'bot' ? 'secondary' : 'outline'}>{server.source === 'bot' ? 'Live' : server.source === 'demo' ? 'Demo record' : server.source === 'removed' ? 'Removed' : 'Last known'}</Badge>
            </TableCell>
            <TableCell className="text-right text-muted-foreground">{formatDate(server.updatedAt)}</TableCell>
          </TableRow>
        )) : (
          <TableRow>
            <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No server records received yet.</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}

export function OverviewSection({ data }: { data: DashboardSnapshot }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Live servers" value={data.stats.serverCount} icon={Bot} hint="Synced from the bot" />
        <MetricCard label="Members" value={data.stats.memberCount} icon={UsersRound} hint="Latest available bot count" />
        <MetricCard label="Staff accounts" value={data.stats.staffCount} icon={Activity} hint="Accounts with a dashboard role" />
        <MetricCard label="Commands today" value={data.stats.commandRunsToday} icon={Command} hint="Recorded bot events" />
        <MetricCard label="Active blacklist" value={data.stats.activeBlacklistCount} icon={ShieldAlert} hint="Current global entries" />
        <MetricCard label="Premium grants" value={data.stats.activePremiumCount} icon={Sparkles} hint="Current user and server grants" />
      </div>

      <Card className="border-border/80 bg-card">
        <CardHeader>
          <CardTitle>Recent servers</CardTitle>
          <CardDescription>Live records are supplied by the bot connection.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <ServerTable servers={data.servers} compact />
        </CardContent>
      </Card>
    </div>
  )
}

export function ServersSection({ servers }: { servers: ServerRow[] }) {
  return (
    <Card className="border-border/80 bg-card">
      <CardHeader>
        <CardTitle>Servers</CardTitle>
        <CardDescription>Removed and last-known records remain for reference; only live rows count as active.</CardDescription>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <ServerTable servers={servers} />
      </CardContent>
    </Card>
  )
}

export function AuditSection({ rows }: { rows: AuditRow[] }) {
  return (
    <Card className="border-border/80 bg-card">
      <CardHeader>
        <CardTitle>Audit log</CardTitle>
        <CardDescription>Recent owner and staff changes, newest first.</CardDescription>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Actor</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead className="text-right">When</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length ? rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-medium">{row.actor}</TableCell>
                <TableCell>{row.action.replaceAll('.', ' ')}</TableCell>
                <TableCell className="max-w-44 truncate text-muted-foreground">{row.entity}{row.entityId ? ` · ${row.entityId}` : ''}</TableCell>
                <TableCell className="text-right text-muted-foreground">{formatDate(row.occurredAt)}</TableCell>
              </TableRow>
            )) : (
              <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No dashboard actions recorded yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

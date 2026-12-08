import {
  Check,
  Eye,
  EyeOff,
  Filter,
  Hammer,
  LockKeyhole,
  MessageSquare,
  Mic,
  Minus,
  Music2,
  Plus,
  ShieldCheck,
  TicketCheck,
  TrendingUp,
  UnlockKeyhole,
  UserRound,
} from 'lucide-react'

const voiceControls = [
  { label: 'Lock room', icon: LockKeyhole },
  { label: 'Unlock room', icon: UnlockKeyhole },
  { label: 'Show room', icon: Eye },
  { label: 'Hide room', icon: EyeOff },
  { label: 'Microphone', icon: Mic },
  { label: 'Room tools', icon: Hammer },
  { label: 'Audio settings', icon: Music2 },
  { label: 'Increase limit', icon: Plus },
  { label: 'Decrease limit', icon: Minus },
  { label: 'Confirm', icon: Check },
]

export function ModerationPreview() {
  return (
    <div aria-hidden className="flex w-full max-w-md flex-col gap-2.5 font-sans">
      <div className="flex items-center gap-2.5 rounded-lg border border-border/80 bg-background/80 px-3.5 py-3 text-xs text-foreground/90">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
          <Check className="size-3.5" />
        </span>
        <span>Timed out <span className="font-medium text-lilac">@loudguy</span> for 10 minutes</span>
      </div>
      <div className="rounded-lg border border-border/80 bg-background/80 p-4">
        <div className="mb-4 flex items-center gap-2 text-xs font-medium text-foreground">
          <span className="font-mono text-primary">#214</span>
          <span>Timeout case</span>
        </div>
        <dl className="grid grid-cols-3 gap-3 text-xs">
          <div className="flex flex-col gap-1.5">
            <dt className="text-muted-foreground">Member</dt>
            <dd>@loudguy</dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className="text-muted-foreground">Moderator</dt>
            <dd>@nova</dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className="text-muted-foreground">Length</dt>
            <dd>10 min</dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-col gap-1.5 text-xs">
          <span className="text-muted-foreground">Reason</span>
          <span>Spamming caps in #general</span>
        </div>
        <p className="mt-4 text-[11px] text-muted-foreground">Example case · Today at 4:21 PM</p>
      </div>
    </div>
  )
}

export function VoiceMasterPreview() {
  return (
    <div aria-hidden className="w-full max-w-sm rounded-xl border border-border/80 bg-background/80 p-4 font-sans">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Voice controls</p>
          <p className="mt-1 text-sm font-medium">your channel</p>
        </div>
        <span className="rounded-md bg-secondary px-2 py-1 font-mono text-[10px] text-muted-foreground">2 members</span>
      </div>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {voiceControls.map(({ label, icon: Icon }, index) => (
          <span
            key={label}
            title={label}
            className={`flex aspect-square items-center justify-center rounded-lg border border-border/80 ${index === 2 ? 'bg-primary/10 text-primary' : 'bg-card text-lilac'}`}
          >
            <Icon className="size-4" />
          </span>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-lg bg-card px-3 py-2.5 text-xs">
        <span className="text-muted-foreground">Room visibility</span>
        <span className="flex items-center gap-1.5 text-foreground"><Eye className="size-3.5 text-primary" /> Open</span>
      </div>
    </div>
  )
}

export function AntiNukePreview() {
  return (
    <div aria-hidden className="w-full max-w-md rounded-xl border border-border/80 bg-background/80 p-4 font-mono text-[11px] leading-6 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        <ShieldCheck className="size-3.5 text-primary" />
        Protection log · example
      </div>
      <p className="text-chart-4">› Burst threshold reached in #general</p>
      <p className="text-destructive">› High-impact actions paused for review</p>
      <p className="text-muted-foreground">› Case saved for staff follow-up</p>
    </div>
  )
}

export function AutoModPreview() {
  return (
    <div aria-hidden className="w-full max-w-md rounded-xl border border-border/80 bg-background/80 p-4 font-sans sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium"><Filter className="size-3.5 text-primary" /> AutoMod rules</div>
        <span className="rounded-full bg-success/10 px-2 py-1 text-[10px] text-success">Example</span>
      </div>
      <div className="flex flex-col gap-2.5">
        {[
          ['Invite links', 'Blocked'],
          ['Rapid messages', '5 message limit'],
          ['Staff alerts', 'Enabled'],
        ].map(([rule, state]) => (
          <div key={rule} className="flex items-center justify-between gap-3 rounded-lg border border-border/80 bg-card/70 px-3 py-2.5 text-xs">
            <span>{rule}</span><span className="text-muted-foreground">{state}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function TicketsPreview() {
  return (
    <div aria-hidden className="w-full max-w-md rounded-xl border border-border/80 bg-background/80 p-4 font-sans sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium"><TicketCheck className="size-3.5 text-primary" /> Support ticket</div>
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">#ticket-042</span>
      </div>
      <div className="mt-4 rounded-lg bg-card/80 p-3">
        <p className="text-xs font-medium">Welcome, how can we help?</p>
        <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">A private conversation is ready for a member and your support team.</p>
      </div>
      <div className="mt-3 flex items-center justify-between text-[10px] text-muted-foreground">
        <span>Assigned to support</span><span>Example flow</span>
      </div>
    </div>
  )
}

export function LevelingPreview() {
  return (
    <div aria-hidden className="w-full max-w-md rounded-xl border border-border/80 bg-background/80 p-4 font-sans sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium"><TrendingUp className="size-3.5 text-primary" /> Community levels</div>
        <span className="text-[10px] text-muted-foreground">This week</span>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-lg border border-border/80 bg-card/70 p-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">M</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs"><span className="font-medium">mira</span><span className="text-muted-foreground">Level 12</span></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full w-2/3 rounded-full bg-primary" /></div>
        </div>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground"><TrendingUp className="size-3 text-success" /> Progress rewards activity</p>
    </div>
  )
}

export function LoggingPreview() {
  const events = [
    { title: 'Message deleted', detail: '#general · 2 min ago', icon: MessageSquare },
    { title: 'Member joined', detail: 'nina · 7 min ago', icon: UserRound },
    { title: 'Member left', detail: 'sol · 11 min ago', icon: UserRound },
  ]

  return (
    <div aria-hidden className="w-full max-w-md rounded-xl border border-border/80 bg-background/80 p-4 font-sans sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium"><MessageSquare className="size-3.5 text-primary" /> Recent activity</div>
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">Example</span>
      </div>
      <div className="flex flex-col gap-2">
        {events.map(({ title, detail, icon: Icon }) => (
          <div key={`${title}-${detail}`} className="flex items-center gap-3 rounded-lg border border-border/80 bg-card/70 px-3 py-2.5">
            <Icon className="size-3.5 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium">{title}</p>
              <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function DashboardPreview() {
  const settings = [
    ['Moderation', 'Timeout and case defaults'],
    ['Music', 'Queue size and limits'],
    ['Logging', 'Channel and event choices'],
  ]

  return (
    <div aria-hidden className="w-full max-w-md rounded-xl border border-border/80 bg-background/80 p-4 font-sans sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="text-xs font-medium">Server settings</div>
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">Example</span>
      </div>
      <div className="flex flex-col gap-2">
        {settings.map(([title, detail]) => (
          <div key={title} className="flex items-center justify-between gap-3 rounded-lg border border-border/80 bg-card/70 px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-xs font-medium">{title}</p>
              <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{detail}</p>
            </div>
            <span className="shrink-0 text-[10px] text-primary">Edit settings</span>
          </div>
        ))}
      </div>
    </div>
  )
}

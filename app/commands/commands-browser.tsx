'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { motion, AnimatePresence } from 'motion/react'
import {
  Activity,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Gamepad2,
  Grid2X2,
  Music2,
  Server,
  Shield,
  SlidersHorizontal,
  UsersRound,
  Search,
  type LucideIcon,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import {
  COMMANDS_URL,
  SAVED_COMMANDS,
  fetcher,
  parseCommands,
  type CommandEntry,
} from '@/lib/seiku-data'

const CATEGORY_SECTIONS = [
  {
    title: 'Server management',
    categories: [
      'ServerManagement',
      'Moderation',
      'ModExtra',
      'Automod',
      'Antinuke',
      'Raid',
      'Verification',
      'Configuration',
      'Logging',
      'Roles',
      'Developer',
    ],
  },
  {
    title: 'Community and fun',
    categories: [
      'Welcome',
      'Tickets',
      'Giveaways',
      'Polls',
      'Engagement',
      'Fun',
      'BoosterRole',
      'Content',
      'Suggestions',
      'Quotes',
      'VoiceMaster',
      'Music',
      'Starboard',
      'AFK',
      'Tags',
      'Announcements',
      'Highlights',
      'Birthdays',
      'Counting',
      'CounterChannels',
      'Social',
      'LastFM',
      'Reminders',
    ],
  },
  {
    title: 'Information',
    categories: ['Utility', 'Stats', 'Snipe', 'Embeds', 'Reference', 'EmbedBuilder', 'Aliases'],
  },
] as const

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  ServerManagement: Server,
  Moderation: Shield,
  ModExtra: Shield,
  Automod: Activity,
  Antinuke: Shield,
  Raid: Activity,
  Verification: Shield,
  Configuration: SlidersHorizontal,
  Logging: Activity,
  Roles: UsersRound,
  Developer: SlidersHorizontal,
  Welcome: UsersRound,
  Tickets: BookOpen,
  Giveaways: Gamepad2,
  Polls: Gamepad2,
  Engagement: UsersRound,
  Fun: Gamepad2,
  BoosterRole: UsersRound,
  Content: BookOpen,
  Suggestions: BookOpen,
  Quotes: BookOpen,
  VoiceMaster: UsersRound,
  Music: Music2,
  Starboard: Activity,
  AFK: UsersRound,
  Tags: BookOpen,
  Announcements: BookOpen,
  Highlights: BookOpen,
  Birthdays: UsersRound,
  Counting: Gamepad2,
  CounterChannels: Activity,
  Social: UsersRound,
  LastFM: Music2,
  Reminders: Activity,
  Utility: BookOpen,
  Stats: Activity,
  Snipe: Activity,
  Embeds: SlidersHorizontal,
  Reference: BookOpen,
  EmbedBuilder: SlidersHorizontal,
  Aliases: SlidersHorizontal,
}

const CATEGORY_LABELS: Record<string, string> = {
  ServerManagement: 'Server Management',
  ModExtra: 'Mod Extra',
  BoosterRole: 'Booster Roles',
  VoiceMaster: 'Voice Master',
  CounterChannels: 'Counters',
  LastFM: 'Last.fm',
  EmbedBuilder: 'Embed Builder',
}

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-muted/60',
        className,
      )}
    />
  )
}

function CommandCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
      <Skeleton className="h-7 w-28" />
      <div className="mt-4 space-y-2.5 border-t border-border pt-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-5 w-24" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-5 w-16" />
        </div>
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <motion.div
      key="loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-10"
    >
      {[0, 1].map((sectionIdx) => (
        <div key={sectionIdx}>
          <div className="flex items-center gap-3">
            <Skeleton className="h-6 w-32" />
            <span className="text-xs text-muted-foreground/60 animate-pulse">
              loading…
            </span>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (sectionIdx * 4 + i) * 0.05, duration: 0.35 }}
              >
                <CommandCardSkeleton />
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </motion.div>
  )
}

export function CommandsBrowser() {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('all')
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())

  const { data, error, isLoading } = useSWR(COMMANDS_URL, fetcher, {
    fallbackData: SAVED_COMMANDS,
    revalidateOnFocus: false,
  })

  const extensions = parseCommands(data ?? SAVED_COMMANDS)
    .map((extension) => ({
      ...extension,
      commands: [...extension.commands].sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
  const showLoading = isLoading && !data

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return extensions
      .filter((ext) => active === 'all' || ext.name === active)
      .map((ext) => ({
        ...ext,
        tree: buildCommandTree(ext.commands, q),
      }))
      .filter((ext) => ext.tree.length > 0)
  }, [extensions, active, query])

  const total = results.reduce((s, e) => s + e.commands.length, 0)

  return (
    <div>
      <div className="relative max-w-2xl">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="search commands..."
          className="h-12 rounded-md border-border bg-card/70 pl-11 font-mono text-sm placeholder:font-sans"
          aria-label="Search commands"
        />
      </div>

      <div className="mt-7 grid gap-7 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-9">
        <aside aria-label="Command categories" className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-2 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground lg:block">
            Categories
          </p>
          <div className="mb-3 flex overflow-x-auto pb-1 lg:mb-4 lg:overflow-visible lg:pb-0">
            <FilterPill
              label="All commands"
              value="all"
              active={active}
              onSelect={setActive}
              count={extensions.reduce((sum, ext) => sum + ext.commands.length, 0)}
              icon={Grid2X2}
            />
          </div>
          <div className="flex items-start gap-5 overflow-x-auto pb-2 lg:flex-col lg:gap-6 lg:overflow-visible lg:pb-0">
            {CATEGORY_SECTIONS.map((section) => {
              const sectionExtensions = section.categories
                .map((category) => extensions.find((extension) => extension.name === category))
                .filter((extension): extension is (typeof extensions)[number] => Boolean(extension))

              if (!sectionExtensions.length) return null

              return (
                <section key={section.title} className="w-max shrink-0 lg:w-full">
                  <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/75">
                    {section.title}
                  </p>
                  <div className="flex gap-1.5 lg:flex-col">
                    {sectionExtensions.map((extension) => (
                      <FilterPill
                        key={extension.name}
                        label={CATEGORY_LABELS[extension.name] ?? extension.name}
                        value={extension.name}
                        active={active}
                        onSelect={setActive}
                        count={extension.commands.length}
                        icon={CATEGORY_ICONS[extension.name] ?? BookOpen}
                      />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        </aside>

        <div className="min-w-0">
      <p className="mb-4 flex min-h-5 items-center justify-between text-xs text-muted-foreground">
        <span>{showLoading ? 'Loading commands…' : `${total} command${total === 1 ? '' : 's'}`}</span>
        {error && <span className="text-primary/80">saved catalog</span>}
      </p>
      <div>
        <AnimatePresence mode="wait">
          {showLoading ? (
            <LoadingSkeleton key="skeleton" />
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-9"
            >
              <AnimatePresence mode="popLayout">
                {results.map((ext) => (
                  <motion.section
                    key={ext.name}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="mb-3 flex items-center justify-between border-b border-border/80 pb-2.5">
                      <h2 className="text-sm font-semibold tracking-tight">{ext.name}</h2>
                      <span className="font-mono text-[11px] text-muted-foreground">{ext.commands.length.toString().padStart(2, '0')}</span>
                    </div>
                    <div className="flex flex-col divide-y divide-border/70">
                      {ext.tree.map((node) => (
                        <CommandTreeNode
                          key={`${ext.name}:${node.path}`}
                          node={node}
                          extension={ext.name}
                          expanded={expanded}
                          setExpanded={setExpanded}
                          forceExpanded={active !== 'all' || Boolean(query.trim())}
                        />
                      ))}
                    </div>
                  </motion.section>
                ))}
              </AnimatePresence>

              {results.length === 0 && (
                <div className="rounded-md border border-dashed border-border bg-card/40 p-12 text-center">
                  <p className="font-medium">No commands found</p>
                  <p className="mt-1 text-sm text-muted-foreground">try a different search term.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
        </div>
      </div>
    </div>
  )
}

function FilterPill({
  label,
  value,
  active,
  onSelect,
  count,
  icon: Icon,
}: {
  label: string
  value: string
  active: string
  onSelect: (v: string) => void
  count: number
  icon: LucideIcon
}) {
  const isActive = active === value
  return (
    <button
      onClick={() => onSelect(value)}
      className={cn(
        'flex shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all duration-200 hover:-translate-y-px lg:w-full lg:text-sm',
        isActive
          ? 'border-primary/25 bg-primary/10 text-foreground shadow-sm shadow-primary/5'
          : 'border-transparent text-muted-foreground hover:border-border/80 hover:bg-card/80 hover:text-foreground',
      )}
    >
      <Icon className={cn('size-3.5 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground/75')} aria-hidden="true" />
      <span className="min-w-0 flex-1 whitespace-nowrap">{label}</span>
      <span className={cn(
        'shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums',
        isActive ? 'bg-primary/10 text-primary' : 'bg-secondary/70 text-muted-foreground/75',
      )}>
        {count}
      </span>
    </button>
  )
}

type CommandNode = {
  path: string
  label: string
  command?: CommandEntry
  children: CommandNode[]
}

function buildCommandTree(commands: CommandEntry[], query: string): CommandNode[] {
  const roots: CommandNode[] = []
  const byPath = new Map<string, CommandNode>()

  for (const command of commands) {
    const parts = command.name.split(' ')
    let parent: CommandNode | undefined
    let path = ''

    for (const label of parts) {
      path = path ? `${path} ${label}` : label
      let node = byPath.get(path)
      if (!node) {
        node = { path, label, children: [] }
        byPath.set(path, node)
        if (parent) parent.children.push(node)
        else roots.push(node)
      }
      parent = node
    }

    if (parent) parent.command = command
  }

  const needle = query.trim().toLowerCase()
  const filterTree = (node: CommandNode): CommandNode | null => {
    const children = node.children
      .map(filterTree)
      .filter((child): child is CommandNode => child !== null)
    const matches = !needle || [node.path, ...(node.command?.aliases ?? [])]
      .some((value) => value.toLowerCase().includes(needle))

    if (!matches && children.length === 0) return null
    return { ...node, children }
  }

  return roots
    .map(filterTree)
    .filter((node): node is CommandNode => node !== null)
    .sort((a, b) => a.label.localeCompare(b.label))
}

function CommandTreeNode({
  node,
  extension,
  expanded,
  setExpanded,
  forceExpanded,
  depth = 0,
}: {
  node: CommandNode
  extension: string
  expanded: Set<string>
  setExpanded: (next: Set<string>) => void
  forceExpanded: boolean
  depth?: number
}) {
  const key = `${extension}:${node.path}`
  const isExpanded = forceExpanded || expanded.has(key)
  const hasChildren = node.children.length > 0

  if (!hasChildren && node.command) {
    return <CommandRow command={node.command} depth={depth} />
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${node.command?.name ?? node.path} command group`}
        onClick={() => {
          const next = new Set(expanded)
          if (next.has(key)) next.delete(key)
          else next.add(key)
          setExpanded(next)
        }}
        style={{ paddingLeft: `${depth * 16}px` }}
        className="group flex w-full items-center gap-2 py-3.5 text-left transition-colors hover:text-primary"
      >
        {isExpanded ? <ChevronDown className="size-3.5 shrink-0" /> : <ChevronRight className="size-3.5 shrink-0" />}
        <span className="font-mono text-[13px] font-medium text-foreground group-hover:text-primary">
          ,{node.command?.name ?? node.path}
        </span>
        {node.command?.aliases.length ? (
          <span className="hidden min-w-0 truncate font-mono text-[11px] text-muted-foreground sm:inline">
            {node.command.aliases.join(' · ')}
          </span>
        ) : null}
        <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground">
          {node.children.length} {node.children.length === 1 ? 'subcommand' : 'subcommands'}
        </span>
      </button>
      {isExpanded && (
        <div className="divide-y divide-border/40 border-l border-border/70" style={{ marginLeft: `${depth * 16 + 7}px` }}>
          {node.children.map((child) => (
            <CommandTreeNode
              key={`${extension}:${child.path}`}
              node={child}
              extension={extension}
              expanded={expanded}
              setExpanded={setExpanded}
              forceExpanded={forceExpanded}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function CommandRow({ command, depth }: { command: CommandEntry; depth: number }) {
  return (
    <div
      style={{ paddingLeft: `${depth * 16 + 22}px` }}
      className="group flex flex-col gap-2 py-3 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-5"
    >
      <span className="font-mono text-[12px] font-medium text-foreground transition-colors group-hover:text-primary">
        ,{command.name}
      </span>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:justify-end">
        {command.aliases.length ? command.aliases.map((alias) => (
          <span key={alias} className="font-mono text-[11px] text-muted-foreground">{alias}</span>
        )) : <span className="text-xs text-muted-foreground/60">no aliases</span>}
        {command.permissions?.map((permission) => (
          <span key={permission} className="rounded-sm border border-primary/25 bg-primary/5 px-1.5 py-0.5 text-[10px] text-primary">
            {permission}
          </span>
        ))}
      </div>
    </div>
  )
}
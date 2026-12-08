import 'server-only'

import { and, asc, count, desc, eq, gt, inArray, isNull, ne, or } from 'drizzle-orm'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { DASHBOARD_PERMISSIONS, type DashboardPermission } from '@/lib/dashboard-permissions'
import { refreshStats } from '@/lib/site'
import {
  botCommands,
  botStats,
  dashboardAnnouncements,
  dashboardAuditLog,
  dashboardBlacklist,
  dashboardCommandRuns,
  dashboardCommandSettings,
  dashboardPremium,
  dashboardRoles,
  dashboardServers,
  dashboardSettings,
  siteSettings,
  user,
} from '@/lib/db/schema'

const permanentOwnerUsernames = new Set(['jah', 'admin'])

export type DashboardActor = {
  id: string
  username: string
  name: string
  roleKey: string
  isOwner: boolean
  permissions: DashboardPermission[]
}

export async function seedDashboardRoles() {
  await db
    .insert(dashboardRoles)
    .values([
      {
        roleKey: 'support',
        name: 'Support',
        description: 'Handle support requests and review server status.',
        permissions: ['overview.read', 'servers.read'],
        isSystem: true,
      },
      {
        roleKey: 'moderator',
        name: 'Moderator',
        description: 'Review servers and manage moderation controls.',
        permissions: [
          'overview.read',
          'servers.read',
          'blacklist.manage',
          'premium.manage',
          'commands.manage',
          'audit.read',
        ],
        isSystem: true,
      },
    ])
    .onConflictDoNothing()
}

export async function getDashboardActor(requestHeaders?: Headers): Promise<DashboardActor | null> {
  const session = await auth.api.getSession({ headers: requestHeaders ?? (await headers()) })
  if (!session?.user) return null

  const [record] = await db
    .select({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      banned: user.banned,
    })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1)

  if (!record || record.banned) return null
  const username = record.username?.trim().toLowerCase() ?? ''
  const isOwner = permanentOwnerUsernames.has(username)

  if (isOwner && record.role !== 'owner') {
    await db.update(user).set({ role: 'owner', updatedAt: new Date() }).where(eq(user.id, record.id))
  }

  const roleKey = isOwner ? 'owner' : record.role?.trim().toLowerCase() ?? ''
  if (!roleKey || (roleKey === 'owner' && !isOwner)) return null

  if (isOwner) {
    return {
      id: record.id,
      username,
      name: record.name,
      roleKey,
      isOwner: true,
      permissions: [...DASHBOARD_PERMISSIONS],
    }
  }

  const [role] = await db
    .select({ permissions: dashboardRoles.permissions })
    .from(dashboardRoles)
    .where(eq(dashboardRoles.roleKey, roleKey))
    .limit(1)

  const permissions = Array.isArray(role?.permissions)
    ? role.permissions.filter((permission): permission is DashboardPermission =>
        DASHBOARD_PERMISSIONS.includes(permission as DashboardPermission),
      )
    : []

  return {
    id: record.id,
    username,
    name: record.name,
    roleKey,
    isOwner: false,
    permissions,
  }
}

export function canAccess(actor: DashboardActor, permission: DashboardPermission) {
  return actor.isOwner || actor.permissions.includes(permission)
}

function iso(value: Date | null) {
  return value?.toISOString() ?? null
}

function enabledSetting(value: unknown, fallback: boolean) {
  return value && typeof value === 'object' && 'enabled' in value && typeof value.enabled === 'boolean'
    ? value.enabled
    : fallback
}

export async function getDashboardSnapshot(actor: DashboardActor) {
  const can = (permission: DashboardPermission) => canAccess(actor, permission)
  const now = new Date()
  const startOfDay = new Date(now)
  startOfDay.setHours(0, 0, 0, 0)
  await refreshStats()

  const [
    statsRow,
    serverCountRows,
    staffCountRows,
    activeBlacklistRows,
    activePremiumRows,
    commandRunRows,
    serverRows,
    staffRows,
    roleRows,
    blacklistRows,
    premiumRows,
    commandRows,
    announcementRows,
    auditRows,
    settingRows,
    publicSettingsRows,
  ] = await Promise.all([
    db.select().from(botStats).where(eq(botStats.id, 1)).limit(1),
    db.select({ value: count() }).from(dashboardServers).where(eq(dashboardServers.source, 'bot')),
    db
      .select({ value: count() })
      .from(user)
      .where(and(ne(user.role, 'owner'), or(eq(user.banned, false), isNull(user.banned)))),
    db.select({ value: count() }).from(dashboardBlacklist).where(isNull(dashboardBlacklist.revokedAt)),
    db
      .select({ value: count() })
      .from(dashboardPremium)
      .where(and(isNull(dashboardPremium.revokedAt), or(isNull(dashboardPremium.expiresAt), gt(dashboardPremium.expiresAt, now)))),
    db
      .select({ value: count() })
      .from(dashboardCommandRuns)
      .where(gt(dashboardCommandRuns.occurredAt, startOfDay)),
    can('servers.read')
      ? db.select().from(dashboardServers).orderBy(desc(dashboardServers.updatedAt)).limit(100)
      : Promise.resolve([]),
    actor.isOwner
      ? db
          .select({ id: user.id, username: user.username, name: user.name, role: user.role, createdAt: user.createdAt })
          .from(user)
          .where(
            and(
              or(ne(user.role, 'owner'), inArray(user.username, ['jah', 'admin'])),
              or(eq(user.banned, false), isNull(user.banned)),
            ),
          )
          .orderBy(asc(user.username))
          .limit(100)
      : Promise.resolve([]),
    actor.isOwner
      ? db.select().from(dashboardRoles).orderBy(asc(dashboardRoles.name))
      : Promise.resolve([]),
    can('blacklist.manage')
      ? db.select().from(dashboardBlacklist).where(isNull(dashboardBlacklist.revokedAt)).orderBy(desc(dashboardBlacklist.createdAt)).limit(100)
      : Promise.resolve([]),
    can('premium.manage')
      ? db
          .select()
          .from(dashboardPremium)
          .where(and(isNull(dashboardPremium.revokedAt), or(isNull(dashboardPremium.expiresAt), gt(dashboardPremium.expiresAt, now))))
          .orderBy(desc(dashboardPremium.createdAt))
          .limit(100)
      : Promise.resolve([]),
    can('commands.manage')
      ? db
          .select({
            name: botCommands.name,
            category: botCommands.category,
            description: botCommands.description,
            usage: botCommands.usage,
            enabled: dashboardCommandSettings.enabled,
          })
          .from(botCommands)
          .leftJoin(dashboardCommandSettings, eq(botCommands.name, dashboardCommandSettings.commandName))
          .orderBy(asc(botCommands.category), asc(botCommands.name))
          .limit(300)
      : Promise.resolve([]),
    can('announcements.manage')
      ? db.select().from(dashboardAnnouncements).orderBy(desc(dashboardAnnouncements.createdAt)).limit(100)
      : Promise.resolve([]),
    can('audit.read')
      ? db.select().from(dashboardAuditLog).orderBy(desc(dashboardAuditLog.occurredAt)).limit(100)
      : Promise.resolve([]),
    can('bot.manage')
      ? db.select().from(dashboardSettings).where(or(eq(dashboardSettings.settingKey, 'bot.enabled'), eq(dashboardSettings.settingKey, 'bot.maintenance')))
      : Promise.resolve([]),
    actor.isOwner
      ? db
          .select({
            botName: siteSettings.botName,
            tagline: siteSettings.tagline,
            botInviteUrl: siteSettings.botInviteUrl,
            supportServerUrl: siteSettings.supportServerUrl,
            prefix: siteSettings.prefix,
          })
          .from(siteSettings)
          .where(eq(siteSettings.id, 1))
          .limit(1)
      : Promise.resolve([]),
  ])

  const [stats] = statsRow
  const settingsMap = new Map(settingRows.map((setting) => [setting.settingKey, setting.value]))
  const [publicSettings] = publicSettingsRows

  return {
    stats: {
      serverCount: Number(serverCountRows[0]?.value ?? 0),
      memberCount: stats?.memberCount ?? 0,
      staffCount: Number(staffCountRows[0]?.value ?? 0),
      activeBlacklistCount: Number(activeBlacklistRows[0]?.value ?? 0),
      activePremiumCount: Number(activePremiumRows[0]?.value ?? 0),
      commandRunsToday: Number(commandRunRows[0]?.value ?? 0),
      commandCount: can('commands.manage') ? commandRows.length : 0,
    },
    servers: serverRows.map((server) => ({
      id: server.serverId,
      name: server.name,
      members: server.memberCount,
      source: server.source,
      joinedAt: iso(server.joinedAt),
      premiumUntil: iso(server.premiumUntil),
      updatedAt: iso(server.updatedAt),
    })),
    staff: staffRows.map((staff) => ({
      id: staff.id,
      username: staff.username ?? '',
      name: staff.name,
      role: staff.role ?? 'staff',
      createdAt: iso(staff.createdAt),
      isPermanentOwner: permanentOwnerUsernames.has(staff.username?.toLowerCase() ?? ''),
    })),
    roles: roleRows.map((role) => ({
      id: role.id,
      key: role.roleKey,
      name: role.name,
      description: role.description,
      permissions: role.permissions,
      isSystem: role.isSystem,
    })),
    blacklist: blacklistRows.map((entry) => ({
      id: entry.id,
      targetType: entry.targetType,
      targetId: entry.targetId,
      reason: entry.reason,
      createdBy: entry.createdBy,
      createdAt: iso(entry.createdAt),
    })),
    premium: premiumRows.map((entry) => ({
      id: entry.id,
      targetType: entry.targetType,
      targetId: entry.targetId,
      reason: entry.reason,
      grantedBy: entry.grantedBy,
      createdAt: iso(entry.createdAt),
      expiresAt: iso(entry.expiresAt),
    })),
    commands: commandRows.map((command) => ({ ...command, enabled: command.enabled ?? true })),
    announcements: announcementRows.map((announcement) => ({
      id: announcement.id,
      title: announcement.title,
      body: announcement.body,
      surface: announcement.surface,
      scheduledFor: iso(announcement.scheduledFor),
      publishedAt: iso(announcement.publishedAt),
      createdBy: announcement.createdBy,
      createdAt: iso(announcement.createdAt),
    })),
    audit: auditRows.map((entry) => ({
      id: entry.id,
      actor: entry.actorUsername,
      action: entry.action,
      entity: entry.entityType,
      entityId: entry.entityId,
      detail: entry.detail,
      occurredAt: iso(entry.occurredAt),
    })),
    controls: {
      enabled: enabledSetting(settingsMap.get('bot.enabled'), true),
      maintenance: enabledSetting(settingsMap.get('bot.maintenance'), false),
    },
    siteSettings: publicSettings
      ? {
          botName: publicSettings.botName,
          tagline: publicSettings.tagline,
          botInviteUrl: publicSettings.botInviteUrl,
          supportServerUrl: publicSettings.supportServerUrl,
          prefix: publicSettings.prefix,
        }
      : {
          botName: 'Seiku',
          tagline: '',
          botInviteUrl: '',
          supportServerUrl: 'https://discord.gg/UCc8HJgU8R',
          prefix: '!',
        },
  }
}

export type DashboardSnapshot = Awaited<ReturnType<typeof getDashboardSnapshot>>

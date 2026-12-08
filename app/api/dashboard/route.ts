import { randomUUID } from 'node:crypto'
import { and, eq, isNull } from 'drizzle-orm'
import { hashPassword } from 'better-auth/crypto'
import { NextResponse } from 'next/server'
import { canAccess, getDashboardActor, getDashboardSnapshot } from '@/lib/dashboard'
import { DASHBOARD_PERMISSIONS, type DashboardPermission } from '@/lib/dashboard-permissions'
import { db } from '@/lib/db'
import {
  account,
  botCommands,
  dashboardAnnouncements,
  dashboardAuditLog,
  dashboardBlacklist,
  dashboardCommandSettings,
  dashboardPremium,
  dashboardRoles,
  dashboardSettings,
  siteSettings,
  teamMembers,
  user,
} from '@/lib/db/schema'

export const runtime = 'nodejs'

function json(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

function readObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null
}

function readText(body: Record<string, unknown>, key: string, maxLength: number) {
  return typeof body[key] === 'string' ? body[key].trim().slice(0, maxLength) : ''
}

function readPermissions(value: unknown) {
  if (!Array.isArray(value)) return null
  const allowed = new Set<string>(DASHBOARD_PERMISSIONS)
  return [...new Set(value.filter((permission): permission is string => typeof permission === 'string' && allowed.has(permission)))]
}

function validTargetId(value: string) {
  return value.length >= 3 && value.length <= 128 && /^[a-zA-Z0-9_.:-]+$/.test(value)
}

function safeHttpsUrl(value: string) {
  if (!value) return ''
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

async function writeAudit(
  actor: NonNullable<Awaited<ReturnType<typeof getDashboardActor>>>,
  action: string,
  entityType: string,
  entityId: string | null,
  detail: Record<string, unknown> = {},
) {
  await db.insert(dashboardAuditLog).values({
    actorId: actor.id,
    actorUsername: actor.username,
    action,
    entityType,
    entityId,
    detail,
  })
}

async function requireAccess(request: Request, permission?: DashboardPermission) {
  const actor = await getDashboardActor(request.headers)
  if (!actor) return { actor: null, response: json('Sign in required.', 401) }
  if (permission && !canAccess(actor, permission)) {
    return { actor: null, response: json('You do not have access to this action.', 403) }
  }
  return { actor, response: null }
}

async function requireOwner(request: Request) {
  const access = await requireAccess(request)
  if (access.response) return access
  if (!access.actor?.isOwner) return { actor: null, response: json('Owner access required.', 403) }
  return access
}

async function getBody(request: Request) {
  try {
    return readObject(await request.json())
  } catch {
    return null
  }
}

export async function GET(request: Request) {
  const { actor, response } = await requireAccess(request)
  if (response || !actor) return response
  try {
    const data = await getDashboardSnapshot(actor)
    return NextResponse.json({ data }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return json('Dashboard data is unavailable right now.', 500)
  }
}

export async function POST(request: Request) {
  const body = await getBody(request)
  if (!body) return json('Invalid request.', 400)
  const action = typeof body.action === 'string' ? body.action : ''

  try {
    if (action === 'create-role' || action === 'update-role') {
      const { actor, response } = await requireOwner(request)
      if (response || !actor) return response

      const roleKey = readText(body, 'roleKey', 32).toLowerCase()
      const name = readText(body, 'name', 48)
      const description = readText(body, 'description', 180)
      const permissions = readPermissions(body.permissions)
      if (!/^[a-z][a-z0-9_-]{1,31}$/.test(roleKey) || roleKey === 'owner' || !name || !permissions) {
        return json('Enter a valid role and permission set.', 400)
      }

      if (action === 'create-role') {
        const [created] = await db
          .insert(dashboardRoles)
          .values({ roleKey, name, description, permissions, isSystem: false })
          .onConflictDoNothing()
          .returning({ id: dashboardRoles.id })
        if (!created) return json('That role key is already in use.', 409)
        await writeAudit(actor, 'role.created', 'role', roleKey, { name, permissionCount: permissions.length })
      } else {
        const [updated] = await db
          .update(dashboardRoles)
          .set({ name, description, permissions, updatedAt: new Date() })
          .where(eq(dashboardRoles.roleKey, roleKey))
          .returning({ id: dashboardRoles.id })
        if (!updated) return json('Role not found.', 404)
        await writeAudit(actor, 'role.updated', 'role', roleKey, { name, permissionCount: permissions.length })
      }
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'create-staff') {
      const { actor, response } = await requireOwner(request)
      if (response || !actor) return response

      const username = readText(body, 'username', 30).toLowerCase()
      const name = readText(body, 'name', 60)
      const password = typeof body.password === 'string' ? body.password : ''
      const roleKey = readText(body, 'roleKey', 32).toLowerCase()
      if (!/^[a-z0-9][a-z0-9_.-]{2,29}$/.test(username) || ['jah', 'admin'].includes(username) || !name || password.length < 12 || password.length > 256 || !roleKey || roleKey === 'owner') {
        return json('Use a valid username, role, name, and password of at least 12 characters.', 400)
      }
      const [role] = await db.select({ roleKey: dashboardRoles.roleKey }).from(dashboardRoles).where(eq(dashboardRoles.roleKey, roleKey)).limit(1)
      const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.username, username)).limit(1)
      if (!role) return json('Choose a role that exists.', 400)
      if (existing) return json('That username is already in use.', 409)

      const userId = randomUUID()
      const timestamp = new Date()
      const passwordHash = await hashPassword(password)
      await db.transaction(async (tx) => {
        await tx.insert(user).values({
          id: userId,
          name,
          email: `${username}@staff.seiku.invalid`,
          emailVerified: false,
          username,
          displayUsername: username,
          role: roleKey,
          createdAt: timestamp,
          updatedAt: timestamp,
        })
        await tx.insert(account).values({
          id: randomUUID(),
          accountId: userId,
          providerId: 'credential',
          userId,
          password: passwordHash,
          createdAt: timestamp,
          updatedAt: timestamp,
        })
        await tx.insert(dashboardAuditLog).values({
          actorId: actor.id,
          actorUsername: actor.username,
          action: 'staff.created',
          entityType: 'staff',
          entityId: userId,
          detail: { username, role: roleKey },
        })
      })
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'set-staff-role') {
      const { actor, response } = await requireOwner(request)
      if (response || !actor) return response
      const userId = readText(body, 'userId', 128)
      const roleKey = readText(body, 'roleKey', 32).toLowerCase()
      if (!userId || !roleKey || roleKey === 'owner') return json('Choose a valid staff role.', 400)
      const [role] = await db.select({ roleKey: dashboardRoles.roleKey }).from(dashboardRoles).where(eq(dashboardRoles.roleKey, roleKey)).limit(1)
      const [target] = await db.select({ id: user.id, username: user.username, role: user.role }).from(user).where(eq(user.id, userId)).limit(1)
      if (!role || !target) return json('Staff account or role not found.', 404)
      if (target.role === 'owner' || ['jah', 'admin'].includes(target.username?.toLowerCase() ?? '')) {
        return json('Permanent owners cannot be demoted.', 403)
      }
      await db.update(user).set({ role: roleKey, updatedAt: new Date() }).where(eq(user.id, target.id))
      await writeAudit(actor, 'staff.role_changed', 'staff', target.id, { username: target.username, role: roleKey })
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'remove-staff') {
      const { actor, response } = await requireOwner(request)
      if (response || !actor) return response
      const userId = readText(body, 'userId', 128)
      const [target] = await db.select({ id: user.id, username: user.username, role: user.role }).from(user).where(eq(user.id, userId)).limit(1)
      if (!target) return json('Staff account not found.', 404)
      if (target.role === 'owner' || ['jah', 'admin'].includes(target.username?.toLowerCase() ?? '')) {
        return json('Permanent owners cannot be removed.', 403)
      }
      await db.transaction(async (tx) => {
        await tx.delete(teamMembers).where(eq(teamMembers.userId, target.id))
        await tx.delete(user).where(eq(user.id, target.id))
        await tx.insert(dashboardAuditLog).values({
          actorId: actor.id,
          actorUsername: actor.username,
          action: 'staff.removed',
          entityType: 'staff',
          entityId: target.id,
          detail: { username: target.username },
        })
      })
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'add-blacklist') {
      const { actor, response } = await requireAccess(request, 'blacklist.manage')
      if (response || !actor) return response
      const targetType = readText(body, 'targetType', 12)
      const targetId = readText(body, 'targetId', 128)
      const reason = readText(body, 'reason', 300)
      if (!['user', 'server'].includes(targetType) || !validTargetId(targetId) || !reason) return json('Enter a valid target and reason.', 400)
      const [entry] = await db
        .insert(dashboardBlacklist)
        .values({ targetType, targetId, reason, createdBy: actor.username })
        .returning({ id: dashboardBlacklist.id })
      await writeAudit(actor, 'blacklist.added', targetType, targetId, { reason })
      return NextResponse.json({ ok: true, id: entry.id }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'revoke-blacklist') {
      const { actor, response } = await requireAccess(request, 'blacklist.manage')
      if (response || !actor) return response
      const id = Number(body.id)
      if (!Number.isSafeInteger(id) || id < 1) return json('Invalid blacklist entry.', 400)
      const [entry] = await db
        .update(dashboardBlacklist)
        .set({ revokedAt: new Date() })
        .where(and(eq(dashboardBlacklist.id, id), isNull(dashboardBlacklist.revokedAt)))
        .returning({ targetId: dashboardBlacklist.targetId, targetType: dashboardBlacklist.targetType })
      if (!entry) return json('Blacklist entry not found.', 404)
      await writeAudit(actor, 'blacklist.revoked', entry.targetType, entry.targetId)
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'grant-premium') {
      const { actor, response } = await requireAccess(request, 'premium.manage')
      if (response || !actor) return response
      const targetType = readText(body, 'targetType', 12)
      const targetId = readText(body, 'targetId', 128)
      const reason = readText(body, 'reason', 300)
      const expiresValue = readText(body, 'expiresAt', 40)
      const expiresAt = expiresValue ? new Date(expiresValue) : null
      if (!['user', 'server'].includes(targetType) || !validTargetId(targetId) || (expiresValue && (!expiresAt || Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()))) {
        return json('Enter a valid target and expiry date.', 400)
      }
      const [entry] = await db
        .insert(dashboardPremium)
        .values({ targetType, targetId, reason, expiresAt, grantedBy: actor.username })
        .returning({ id: dashboardPremium.id })
      await writeAudit(actor, 'premium.granted', targetType, targetId, { expiresAt: expiresAt?.toISOString() ?? null, reason })
      return NextResponse.json({ ok: true, id: entry.id }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'revoke-premium') {
      const { actor, response } = await requireAccess(request, 'premium.manage')
      if (response || !actor) return response
      const id = Number(body.id)
      if (!Number.isSafeInteger(id) || id < 1) return json('Invalid premium grant.', 400)
      const [entry] = await db
        .update(dashboardPremium)
        .set({ revokedAt: new Date() })
        .where(and(eq(dashboardPremium.id, id), isNull(dashboardPremium.revokedAt)))
        .returning({ targetId: dashboardPremium.targetId, targetType: dashboardPremium.targetType })
      if (!entry) return json('Premium grant not found.', 404)
      await writeAudit(actor, 'premium.revoked', entry.targetType, entry.targetId)
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'toggle-command') {
      const { actor, response } = await requireAccess(request, 'commands.manage')
      if (response || !actor) return response
      const commandName = readText(body, 'commandName', 80)
      const enabled = body.enabled
      if (!commandName || typeof enabled !== 'boolean') return json('Invalid command setting.', 400)
      const [command] = await db.select().from(botCommands).where(eq(botCommands.name, commandName)).limit(1)
      if (!command) return json('Command not found.', 404)
      await db
        .insert(dashboardCommandSettings)
        .values({
          commandName,
          enabled,
          description: command.description,
          category: command.category,
          usage: command.usage,
          updatedBy: actor.username,
        })
        .onConflictDoUpdate({
          target: dashboardCommandSettings.commandName,
          set: { enabled, updatedBy: actor.username, updatedAt: new Date() },
        })
      await writeAudit(actor, enabled ? 'command.enabled' : 'command.disabled', 'command', commandName)
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'create-announcement') {
      const { actor, response } = await requireAccess(request, 'announcements.manage')
      if (response || !actor) return response
      const title = readText(body, 'title', 100)
      const announcementBody = readText(body, 'body', 1500)
      const surface = readText(body, 'surface', 12)
      const scheduledValue = readText(body, 'scheduledFor', 40)
      const scheduledFor = scheduledValue ? new Date(scheduledValue) : null
      if (!title || !announcementBody || !['site', 'status', 'both'].includes(surface) || (scheduledValue && (!scheduledFor || Number.isNaN(scheduledFor.getTime()) || scheduledFor.getTime() <= Date.now()))) {
        return json('Enter a title, message, surface, and valid future schedule.', 400)
      }
      const [entry] = await db
        .insert(dashboardAnnouncements)
        .values({
          title,
          body: announcementBody,
          surface,
          scheduledFor,
          publishedAt: scheduledFor ? null : new Date(),
          createdBy: actor.username,
        })
        .returning({ id: dashboardAnnouncements.id })
      await writeAudit(actor, 'announcement.created', 'announcement', String(entry.id), { surface, scheduled: Boolean(scheduledFor) })
      return NextResponse.json({ ok: true, id: entry.id }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'delete-announcement') {
      const { actor, response } = await requireAccess(request, 'announcements.manage')
      if (response || !actor) return response
      const id = Number(body.id)
      if (!Number.isSafeInteger(id) || id < 1) return json('Invalid announcement.', 400)
      const [entry] = await db.delete(dashboardAnnouncements).where(eq(dashboardAnnouncements.id, id)).returning({ title: dashboardAnnouncements.title })
      if (!entry) return json('Announcement not found.', 404)
      await writeAudit(actor, 'announcement.deleted', 'announcement', String(id), { title: entry.title })
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'set-bot-control') {
      const { actor, response } = await requireAccess(request, 'bot.manage')
      if (response || !actor) return response
      const key = readText(body, 'key', 40)
      const enabled = body.enabled
      const settingKey = key === 'enabled' ? 'bot.enabled' : key === 'maintenance' ? 'bot.maintenance' : ''
      if (!settingKey || typeof enabled !== 'boolean') return json('Invalid bot control.', 400)
      await db
        .insert(dashboardSettings)
        .values({ settingKey, value: { enabled }, updatedBy: actor.username })
        .onConflictDoUpdate({
          target: dashboardSettings.settingKey,
          set: { value: { enabled }, updatedBy: actor.username, updatedAt: new Date() },
        })
      await writeAudit(actor, 'bot.control_changed', 'bot', key, { enabled })
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (action === 'update-site-settings') {
      const { actor, response } = await requireOwner(request)
      if (response || !actor) return response
      const botName = readText(body, 'botName', 48)
      const tagline = readText(body, 'tagline', 160)
      const prefix = readText(body, 'prefix', 8)
      const botInviteUrl = safeHttpsUrl(readText(body, 'botInviteUrl', 500))
      const supportServerUrl = safeHttpsUrl(readText(body, 'supportServerUrl', 500))
      if (!botName || !tagline || !prefix || botInviteUrl === null || supportServerUrl === null || !supportServerUrl) {
        return json('Check the name, tagline, prefix, and HTTPS links.', 400)
      }
      await db
        .insert(siteSettings)
        .values({ id: 1, botName, tagline, prefix, botInviteUrl, supportServerUrl })
        .onConflictDoUpdate({
          target: siteSettings.id,
          set: { botName, tagline, prefix, botInviteUrl, supportServerUrl, updatedAt: new Date() },
        })
      await writeAudit(actor, 'site.settings_updated', 'site', 'public', { botName, prefix })
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }

    return json('Unknown dashboard action.', 400)
  } catch {
    return json('The change could not be saved. Check the entry and try again.', 500)
  }
}

import 'server-only'
import { and, asc, desc, eq, gte, notInArray, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { botCommands, botStats, botStatsHistory, dashboardCommandSettings, dashboardServers, siteSettings } from '@/lib/db/schema'
import { decryptSecret } from '@/lib/crypto'
import { fetchBotStats } from '@/lib/discord'

const REFRESH_MS = 5 * 60 * 1000
export const DEFAULT_SUPPORT_SERVER_URL = 'https://discord.gg/UCc8HJgU8R'

export type PublicStats = {
  guildCount: number
  memberCount: number
  commandCount: number
  botUsername: string | null
  botAvatar: string | null
  updatedAt: string | null
  connected: boolean
}

export async function getSettings() {
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1))
  return row
}

export async function getPublicSettings() {
  const s = await getSettings()
  const clientId = process.env.DISCORD_CLIENT_ID?.trim()
  const defaultInviteUrl = clientId
    ? `https://discord.com/oauth2/authorize?${new URLSearchParams({ client_id: clientId, scope: 'bot applications.commands' })}`
    : ''

  return {
    botName: s.botName,
    tagline: s.tagline,
    botInviteUrl: s.botInviteUrl || defaultInviteUrl,
    supportServerUrl: s.supportServerUrl || DEFAULT_SUPPORT_SERVER_URL,
    prefix: s.prefix,
  }
}

export type PublicSettings = Awaited<ReturnType<typeof getPublicSettings>>

export async function getCommands() {
  const rows = await db
    .select({ command: botCommands, enabled: dashboardCommandSettings.enabled })
    .from(botCommands)
    .leftJoin(dashboardCommandSettings, eq(botCommands.name, dashboardCommandSettings.commandName))
    .orderBy(asc(botCommands.category), asc(botCommands.name))
  return rows.filter((row) => row.enabled !== false).map((row) => row.command)
}

export async function refreshStats(force = false) {
  const settings = await getSettings()
  let [current] = await db.select().from(botStats).where(eq(botStats.id, 1))
  if (!current) {
    await db.insert(botStats).values({ id: 1, guildCount: 0, memberCount: 0 }).onConflictDoNothing()
    ;[current] = await db.select().from(botStats).where(eq(botStats.id, 1))
  }

  if (!settings.botTokenEncrypted) {
    await db
      .update(dashboardServers)
      .set({ source: 'last-known', updatedAt: new Date() })
      .where(eq(dashboardServers.source, 'bot'))
    return current
  }

  const fresh = current.updatedAt && Date.now() - current.updatedAt.getTime() < REFRESH_MS
  if (fresh && !force) return current

  try {
    const token = decryptSecret(settings.botTokenEncrypted)
    const { guilds, ...stats } = await fetchBotStats(token)
    const now = new Date()
    const [updated] = await db
      .update(botStats)
      .set({ ...stats, lastError: null, updatedAt: now })
      .where(eq(botStats.id, 1))
      .returning()
    await db.insert(botStatsHistory).values({
      guildCount: stats.guildCount,
      memberCount: stats.memberCount,
      recordedAt: now,
    })

    for (let offset = 0; offset < guilds.length; offset += 200) {
      const batch = guilds.slice(offset, offset + 200).filter((guild) => guild.id && guild.name)
      if (!batch.length) continue
      await db
        .insert(dashboardServers)
        .values(batch.map((guild) => ({
          serverId: guild.id,
          name: guild.name,
          memberCount: guild.approximate_member_count ?? 0,
          source: 'bot',
          updatedAt: now,
        })))
        .onConflictDoUpdate({
          target: dashboardServers.serverId,
          set: {
            name: sql`excluded.name`,
            memberCount: sql`excluded.member_count`,
            source: 'bot',
            updatedAt: now,
          },
        })
    }

    if (guilds.length) {
      await db
        .update(dashboardServers)
        .set({ source: 'removed', updatedAt: now })
        .where(and(eq(dashboardServers.source, 'bot'), notInArray(dashboardServers.serverId, guilds.map((guild) => guild.id))))
    } else {
      await db.update(dashboardServers).set({ source: 'removed', updatedAt: now }).where(eq(dashboardServers.source, 'bot'))
    }
    return updated
  } catch (error) {
    console.error('[seiku] stats refresh failed', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    const now = new Date()
    const [updated] = await db
      .update(botStats)
      .set({ lastError: message, updatedAt: now })
      .where(eq(botStats.id, 1))
      .returning()
    await db
      .update(dashboardServers)
      .set({ source: 'last-known', updatedAt: now })
      .where(eq(dashboardServers.source, 'bot'))
    return updated
  }
}

export async function getPublicStats(): Promise<PublicStats> {
  const [stats, settings, commands] = await Promise.all([
    refreshStats(),
    getSettings(),
    getCommands().then((rows) => rows.length),
  ])
  return {
    guildCount: stats.guildCount,
    memberCount: stats.memberCount,
    commandCount: commands,
    botUsername: stats.botUsername,
    botAvatar: stats.botAvatar,
    updatedAt: stats.updatedAt?.toISOString() ?? null,
    connected: Boolean(settings.botTokenEncrypted && stats.updatedAt && !stats.lastError),
  }
}

export async function getStatsHistory(days = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  const rows = await db
    .select()
    .from(botStatsHistory)
    .where(gte(botStatsHistory.recordedAt, since))
    .orderBy(desc(botStatsHistory.recordedAt))
    .limit(500)
  return rows.reverse().map((r) => ({
    time: r.recordedAt.toISOString(),
    guilds: r.guildCount,
    members: r.memberCount,
  }))
}

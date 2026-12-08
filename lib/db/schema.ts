import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  serial,
  bigserial,
  jsonb,
} from 'drizzle-orm/pg-core'

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  username: text('username').unique(),
  displayUsername: text('displayUsername'),
  role: text('role'),
  banned: boolean('banned').default(false),
  banReason: text('banReason'),
  banExpires: timestamp('banExpires'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const teamMembers = pgTable('team_members', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().unique(),
  discordId: text('discord_id'),
  title: text('title').notNull().default(''),
  showOnTeam: boolean('show_on_team').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  discordUsername: text('discord_username'),
  displayName: text('display_name'),
  avatarUrl: text('avatar_url'),
  decorationUrl: text('decoration_url'),
  bannerUrl: text('banner_url'),
  accentColor: integer('accent_color'),
  status: text('status').notNull().default('offline'),
  customStatus: text('custom_status'),
  customStatusEmoji: text('custom_status_emoji'),
  activity: text('activity'),
  lastError: text('last_error'),
  syncedAt: timestamp('synced_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export type TeamMember = typeof teamMembers.$inferSelect

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  impersonatedBy: text('impersonatedBy'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const siteSettings = pgTable('site_settings', {
  id: integer('id').primaryKey().default(1),
  botName: text('bot_name').notNull(),
  tagline: text('tagline').notNull(),
  botInviteUrl: text('bot_invite_url').notNull(),
  supportServerUrl: text('support_server_url').notNull(),
  prefix: text('prefix').notNull(),
  botTokenEncrypted: text('bot_token_encrypted'),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const siteAnnouncements = pgTable('site_announcements', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  category: text('category').notNull().default('Announcement'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const botStats = pgTable('bot_stats', {
  id: integer('id').primaryKey().default(1),
  guildCount: integer('guild_count').notNull().default(0),
  memberCount: integer('member_count').notNull().default(0),
  botId: text('bot_id'),
  botUsername: text('bot_username'),
  botAvatar: text('bot_avatar'),
  lastError: text('last_error'),
  updatedAt: timestamp('updated_at'),
})

export const botStatsHistory = pgTable('bot_stats_history', {
  id: serial('id').primaryKey(),
  guildCount: integer('guild_count').notNull(),
  memberCount: integer('member_count').notNull(),
  recordedAt: timestamp('recorded_at').notNull().defaultNow(),
})

export const botCommands = pgTable('bot_commands', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  usage: text('usage').notNull().default(''),
  aliases: text('aliases').notNull().default(''),
  permissions: text('permissions').notNull().default(''),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const botModuleSettings = pgTable('bot_module_settings', {
  id: integer('id').primaryKey().default(1),
  config: jsonb('config').notNull().default({}),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export type BotCommand = typeof botCommands.$inferSelect
export type SiteSettings = typeof siteSettings.$inferSelect
export type SiteAnnouncement = typeof siteAnnouncements.$inferSelect

export const dashboardRoles = pgTable('dashboard_roles', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  roleKey: text('role_key').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  permissions: jsonb('permissions').$type<string[]>().notNull().default([]),
  isSystem: boolean('is_system').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dashboardServers = pgTable('dashboard_servers', {
  serverId: text('server_id').primaryKey(),
  name: text('name').notNull(),
  memberCount: integer('member_count').notNull().default(0),
  premiumUntil: timestamp('premium_until', { withTimezone: true }),
  joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  source: text('source').notNull().default('demo'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dashboardBlacklist = pgTable('dashboard_blacklist', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  reason: text('reason').notNull(),
  createdBy: text('created_by').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
})

export const dashboardPremium = pgTable('dashboard_premium', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  reason: text('reason').notNull().default(''),
  grantedBy: text('granted_by').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
})

export const dashboardCommandSettings = pgTable('dashboard_command_settings', {
  commandName: text('command_name').primaryKey(),
  enabled: boolean('enabled').notNull().default(true),
  description: text('description'),
  category: text('category'),
  usage: text('usage'),
  updatedBy: text('updated_by').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dashboardAnnouncements = pgTable('dashboard_announcements', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  surface: text('surface').notNull().default('both'),
  scheduledFor: timestamp('scheduled_for', { withTimezone: true }),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdBy: text('created_by').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dashboardAuditLog = pgTable('dashboard_audit_log', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  actorId: text('actor_id').notNull(),
  actorUsername: text('actor_username').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id'),
  detail: jsonb('detail').$type<Record<string, unknown>>().notNull().default({}),
  ipAddress: text('ip_address'),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dashboardSettings = pgTable('dashboard_settings', {
  settingKey: text('setting_key').primaryKey(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull().default({}),
  updatedBy: text('updated_by').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dashboardLoginAttempts = pgTable('dashboard_login_attempts', {
  bucketKey: text('bucket_key').primaryKey(),
  failures: integer('failures').notNull().default(0),
  windowStartedAt: timestamp('window_started_at', { withTimezone: true }).notNull().defaultNow(),
  blockedUntil: timestamp('blocked_until', { withTimezone: true }),
})

export const dashboardCommandRuns = pgTable('dashboard_command_runs', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  commandName: text('command_name').notNull(),
  serverId: text('server_id').notNull().default(''),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dashboardTickets = pgTable('dashboard_tickets', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  requesterId: text('requester_id').notNull(),
  requesterName: text('requester_name').notNull(),
  serverId: text('server_id').notNull().default(''),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('open'),
  assignedTo: text('assigned_to'),
  internalNotes: text('internal_notes').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

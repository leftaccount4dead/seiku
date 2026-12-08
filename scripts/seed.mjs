import pg from 'pg'

const { Pool } = pg

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Run with: node --env-file=.env.local scripts/seed.mjs')
  process.exit(1)
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const settings = {
  botName: 'Seiku',
  tagline: 'Moderation, automod, embeds, and tickets for Discord servers that take themselves seriously.',
  prefix: '!',
  botInviteUrl: '',
  supportServerUrl: 'https://discord.gg/UCc8HJgU8R',
}

const commands = [
  ['ban', 'Moderation', 'Ban a member from the server', 'ban <user> [reason]', 'b'],
  ['kick', 'Moderation', 'Remove a member from the server', 'kick <user> [reason]', 'k'],
  ['timeout', 'Moderation', 'Temporarily mute a member', 'timeout <user> <duration> [reason]', 'mute'],
  ['warn', 'Moderation', 'Log a warning against a member', 'warn <user> [reason]', ''],
  ['antinuke', 'Antinuke', 'Configure anti-nuke protection', 'antinuke <status|punish|whitelist>', ''],
  ['automod', 'Automod', 'Toggle automod filters', 'automod <filter> <on|off>', 'am'],
  ['automod-threshold', 'Automod', 'Change a filter sensitivity', 'automod-threshold <filter> <1-5>', ''],
  ['embed', 'Embeds', 'Launch the interactive embed builder', 'embed', 'eb'],
  ['embed-send', 'Embeds', 'Send a saved embed to a channel', 'embed-send <id> #channel', ''],
  ['ticket-setup', 'Tickets', 'Set up the ticket panel', 'ticket-setup #channel', ''],
  ['ticket-close', 'Tickets', 'Close the current ticket', 'ticket-close [reason]', ''],
  ['play', 'Music', 'Queue a track in your voice channel', 'play <query>', 'p'],
  ['skip', 'Music', 'Skip the current track', 'skip', 's'],
  ['help', 'Utility', 'List every command or details for one', 'help [command]', 'h'],
  ['ping', 'Utility', 'Check gateway and API latency', 'ping', ''],
  ['serverinfo', 'Utility', 'Show information about this server', 'serverinfo', 'si'],
]

const announcements = [
  [
    'Seiku dashboard is live',
    'Server owners can now tune commands, review the audit log, and publish announcements from the dashboard.',
    'Release',
  ],
  [
    'Faster antinuke detection',
    'Antinuke now evaluates audit-log events in batches, catching mass actions several seconds sooner.',
    'Improvement',
  ],
]

async function main() {
  const client = await pool.connect()
  try {
    await client.query('begin')

    await client.query(
      `insert into site_settings (id, bot_name, tagline, prefix, bot_invite_url, support_server_url)
       values (1, $1, $2, $3, $4, $5)
       on conflict (id) do nothing`,
      [settings.botName, settings.tagline, settings.prefix, settings.botInviteUrl, settings.supportServerUrl],
    )

    await client.query(
      `insert into bot_stats (id, guild_count, member_count) values (1, 0, 0) on conflict (id) do nothing`,
    )

    for (const [name, category, description, usage, aliases] of commands) {
      await client.query(
        `insert into bot_commands (name, category, description, usage, aliases)
         values ($1, $2, $3, $4, $5)
         on conflict (name) do nothing`,
        [name, category, description, usage, aliases],
      )
    }

    for (const [title, body, category] of announcements) {
      const { rows } = await client.query('select 1 from site_announcements where title = $1', [title])
      if (!rows.length) {
        await client.query(
          'insert into site_announcements (title, body, category) values ($1, $2, $3)',
          [title, body, category],
        )
      }
    }

    await client.query(
      `insert into dashboard_settings (setting_key, value, updated_by)
       values ('bot.enabled', '{"enabled": true}'::jsonb, 'seed'),
              ('bot.maintenance', '{"enabled": false}'::jsonb, 'seed')
       on conflict (setting_key) do nothing`,
    )

    await client.query('commit')
    console.log('Seeded site settings, stats row, %d commands, %d announcements.', commands.length, announcements.length)
  } catch (error) {
    await client.query('rollback')
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

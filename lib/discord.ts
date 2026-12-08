import 'server-only'

const API = 'https://discord.com/api/v10'

type DiscordUser = { id: string; username: string; avatar: string | null }
type DiscordGuild = { id: string; name: string; approximate_member_count?: number }

export class DiscordError extends Error {}

async function discordGet<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bot ${token}` },
    cache: 'no-store',
  })
  if (res.status === 401) throw new DiscordError('Invalid bot token')
  if (!res.ok) throw new DiscordError(`Discord API error (${res.status})`)
  return res.json() as Promise<T>
}

export async function fetchBotUser(token: string) {
  return discordGet<DiscordUser>('/users/@me', token)
}

export async function fetchBotGuilds(token: string) {
  const guilds: DiscordGuild[] = []
  let after = '0'

  for (let page = 0; page < 500; page++) {
    const batch = await discordGet<DiscordGuild[]>(
      `/users/@me/guilds?with_counts=true&limit=200&after=${after}`,
      token,
    )
    guilds.push(...batch)
    if (batch.length < 200) break
    after = batch[batch.length - 1].id
  }

  return guilds
}

export async function fetchBotGuildIds(token: string) {
  return (await fetchBotGuilds(token)).map((guild) => guild.id)
}

export async function fetchBotStats(token: string) {
  const [bot, guilds] = await Promise.all([fetchBotUser(token), fetchBotGuilds(token)])
  const memberCount = guilds.reduce((total, guild) => total + (guild.approximate_member_count ?? 0), 0)

  return {
    botId: bot.id,
    botUsername: bot.username,
    botAvatar: bot.avatar
      ? `https://cdn.discordapp.com/avatars/${bot.id}/${bot.avatar}.png?size=256`
      : null,
    guildCount: guilds.length,
    memberCount,
    guilds,
  }
}

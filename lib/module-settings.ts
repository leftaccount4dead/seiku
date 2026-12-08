export type ModuleSettings = {
  moderation: {
    enabled: boolean
    timeoutMinutes: number
    logChannelId: string
  }
  antiNuke: {
    enabled: boolean
    maxChannelDeletes: number
    maxRoleDeletes: number
    punishment: 'kick' | 'ban'
  }
  autoMod: {
    enabled: boolean
    blockInvites: boolean
    spamThreshold: number
  }
  tickets: {
    enabled: boolean
    categoryChannelId: string
    staffRoleId: string
  }
  music: {
    enabled: boolean
    maxQueueSize: number
  }
  levels: {
    enabled: boolean
    xpPerMessage: number
    cooldownSeconds: number
  }
  logging: {
    enabled: boolean
    channelId: string
    logMessages: boolean
    logMembers: boolean
  }
}

export const DEFAULT_MODULE_SETTINGS: ModuleSettings = {
  moderation: { enabled: false, timeoutMinutes: 60, logChannelId: '' },
  antiNuke: { enabled: false, maxChannelDeletes: 3, maxRoleDeletes: 3, punishment: 'ban' },
  autoMod: { enabled: false, blockInvites: true, spamThreshold: 5 },
  tickets: { enabled: false, categoryChannelId: '', staffRoleId: '' },
  music: { enabled: false, maxQueueSize: 100 },
  levels: { enabled: false, xpPerMessage: 15, cooldownSeconds: 60 },
  logging: { enabled: false, channelId: '', logMessages: true, logMembers: true },
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean'
}

function isIntegerBetween(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}

function isDiscordId(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 20 && /^\d*$/.test(value)
}

export function parseModuleSettings(value: unknown): ModuleSettings | null {
  let parsed = value
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value)
    } catch {
      return null
    }
  }

  if (!isRecord(parsed)) return null

  const moderation = parsed.moderation
  const antiNuke = parsed.antiNuke
  const autoMod = parsed.autoMod
  const tickets = parsed.tickets
  const music = parsed.music
  const levels = parsed.levels
  const logging = parsed.logging

  if (!isRecord(moderation) || !isRecord(antiNuke) || !isRecord(autoMod) || !isRecord(tickets) || !isRecord(music) || !isRecord(levels) || !isRecord(logging)) {
    return null
  }

  if (
    !isBoolean(moderation.enabled) ||
    !isIntegerBetween(moderation.timeoutMinutes, 5, 10080) ||
    !isDiscordId(moderation.logChannelId) ||
    !isBoolean(antiNuke.enabled) ||
    !isIntegerBetween(antiNuke.maxChannelDeletes, 1, 10) ||
    !isIntegerBetween(antiNuke.maxRoleDeletes, 1, 10) ||
    (antiNuke.punishment !== 'kick' && antiNuke.punishment !== 'ban') ||
    !isBoolean(autoMod.enabled) ||
    !isBoolean(autoMod.blockInvites) ||
    !isIntegerBetween(autoMod.spamThreshold, 2, 20) ||
    !isBoolean(tickets.enabled) ||
    !isDiscordId(tickets.categoryChannelId) ||
    !isDiscordId(tickets.staffRoleId) ||
    !isBoolean(music.enabled) ||
    !isIntegerBetween(music.maxQueueSize, 10, 500) ||
    !isBoolean(levels.enabled) ||
    !isIntegerBetween(levels.xpPerMessage, 1, 100) ||
    !isIntegerBetween(levels.cooldownSeconds, 5, 300) ||
    !isBoolean(logging.enabled) ||
    !isDiscordId(logging.channelId) ||
    !isBoolean(logging.logMessages) ||
    !isBoolean(logging.logMembers)
  ) {
    return null
  }

  return {
    moderation: {
      enabled: moderation.enabled,
      timeoutMinutes: moderation.timeoutMinutes,
      logChannelId: moderation.logChannelId,
    },
    antiNuke: {
      enabled: antiNuke.enabled,
      maxChannelDeletes: antiNuke.maxChannelDeletes,
      maxRoleDeletes: antiNuke.maxRoleDeletes,
      punishment: antiNuke.punishment,
    },
    autoMod: {
      enabled: autoMod.enabled,
      blockInvites: autoMod.blockInvites,
      spamThreshold: autoMod.spamThreshold,
    },
    tickets: {
      enabled: tickets.enabled,
      categoryChannelId: tickets.categoryChannelId,
      staffRoleId: tickets.staffRoleId,
    },
    music: {
      enabled: music.enabled,
      maxQueueSize: music.maxQueueSize,
    },
    levels: {
      enabled: levels.enabled,
      xpPerMessage: levels.xpPerMessage,
      cooldownSeconds: levels.cooldownSeconds,
    },
    logging: {
      enabled: logging.enabled,
      channelId: logging.channelId,
      logMessages: logging.logMessages,
      logMembers: logging.logMembers,
    },
  }
}

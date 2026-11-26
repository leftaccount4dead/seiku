export const INVITE_URL = process.env.NEXT_PUBLIC_SEIKU_INVITE_URL ?? ''
export const SUPPORT_URL = 'https://discord.gg/kgfmjpuUJ8'
export const DOCS_URL = process.env.NEXT_PUBLIC_SEIKU_DOCS_URL ?? ''

export const COMMANDS_URL = '/api/commands'
export const STATUS_URL = '/api/status'

export const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return response.json()
}

export type CommandEntry = {
  name: string
  aliases: string[]
  permissions?: string[]
}

export type Extension = {
  name: string
  commands: CommandEntry[]
}

export function parseCommands(data: unknown): Extension[] {
  if (!data || typeof data !== 'object') return []
  return Object.entries(data as Record<string, unknown>).map(([extensionName, rawCommands]) => {
    const commands: CommandEntry[] =
      rawCommands && typeof rawCommands === 'object'
        ? Object.entries(rawCommands as Record<string, any>).map(([commandName, info]) => ({
            name: commandName,
            aliases: Array.isArray(info?.aliases) ? info.aliases : [],
            permissions: Array.isArray(info?.permissions) ? info.permissions : undefined,
          }))
        : []
    return { name: extensionName, commands }
  })
}
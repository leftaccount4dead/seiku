export type BotApiTarget = {
  requestUrl: string
  safeTarget: string
}

export function getBotApiTarget(path: '/health' | '/commands'): BotApiTarget | null {
  const configuredUrl = process.env.BOT_API_URL?.trim()
  if (!configuredUrl) return null

  try {
    const base = new URL(configuredUrl)
    if (base.protocol !== 'http:' && base.protocol !== 'https:') return null

    const basePath = base.pathname.replace(/\/+$/, '')
    const endpointPath = `${basePath}${path}`
    const requestUrl = new URL(endpointPath, base.origin)

    return {
      requestUrl: requestUrl.toString(),
      safeTarget: `${requestUrl.origin}${requestUrl.pathname}`,
    }
  } catch {
    return null
  }
}

type FetchErrorDetail = {
  name?: string
  message?: string
  code?: string | number
  errno?: string | number
  syscall?: string
  address?: string
  port?: string | number
  cause?: FetchErrorDetail
  errors?: FetchErrorDetail[]
}

function sanitize(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined

  const secret = process.env.BOT_API_SECRET
  return value
    .replace(/https?:\/\/[^/\s@]+@/gi, '[redacted]@')
    .replace(secret ? new RegExp(secret.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g') : /$^/, '[redacted]')
}

export function describeFetchError(error: unknown, depth = 0): FetchErrorDetail {
  if (!error || typeof error !== 'object' || depth > 4) {
    return { message: sanitize(String(error)) }
  }

  const value = error as Record<string, unknown>
  const detail: FetchErrorDetail = {
    name: sanitize(value.name),
    message: sanitize(value.message),
    code: typeof value.code === 'string' || typeof value.code === 'number' ? value.code : undefined,
    errno: typeof value.errno === 'string' || typeof value.errno === 'number' ? value.errno : undefined,
    syscall: sanitize(value.syscall),
    address: sanitize(value.address),
    port: typeof value.port === 'string' || typeof value.port === 'number' ? value.port : undefined,
  }

  if (value.cause) detail.cause = describeFetchError(value.cause, depth + 1)
  if (Array.isArray(value.errors)) {
    detail.errors = value.errors.slice(0, 5).map((nested) => describeFetchError(nested, depth + 1))
  }
  return detail
}

export function fetchErrorCode(error: unknown): string | null {
  if (!error || typeof error !== 'object') return null
  const value = error as Record<string, unknown>
  if (value.name === 'TimeoutError') return 'TIMEOUT'
  if (typeof value.code === 'string') return value.code
  if (value.cause) return fetchErrorCode(value.cause)
  if (Array.isArray(value.errors)) {
    for (const nested of value.errors) {
      const code = fetchErrorCode(nested)
      if (code) return code
    }
  }
  return null
}
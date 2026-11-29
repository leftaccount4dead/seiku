import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const apiUrl = process.env.BOT_API_URL?.replace(/\/+$/, '')
  const checkedAt = new Date().toISOString()

  if (!apiUrl) {
    return NextResponse.json({
      ok: false,
      latency_ms: null,
      guilds: null,
      diagnostic: {
        state: 'configuration_error',
        httpStatus: null,
        checkedAt,
        lastSuccessfulFetch: null,
        error: 'BOT_API_URL is not configured.',
      },
    }, { status: 503 })
  }

  try {
    const response = await fetch(`${apiUrl}/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    const body: unknown = await response.json().catch(() => null)
    const data = body && typeof body === 'object' ? body as Record<string, unknown> : null
    const healthy = response.ok && data?.ok === true
    const error = healthy
      ? null
      : typeof data?.error === 'string'
        ? data.error
        : response.ok
          ? 'The bot health endpoint reports the bot as offline.'
          : `Bot API returned HTTP ${response.status}.`

    return NextResponse.json({
      ok: healthy,
      latency_ms: typeof data?.latency_ms === 'number' && Number.isFinite(data.latency_ms) ? data.latency_ms : null,
      guilds: typeof data?.guilds === 'number' && Number.isFinite(data.guilds) ? data.guilds : null,
      diagnostic: {
        state: healthy ? 'online' : response.status === 401 || response.status === 403 ? 'auth_failure' : response.status >= 500 ? 'server_error' : 'offline',
        httpStatus: response.status,
        checkedAt,
        lastSuccessfulFetch: healthy ? checkedAt : null,
        error,
      },
    }, { status: response.status })
  } catch (cause) {
    const timedOut = cause instanceof Error && cause.name === 'TimeoutError'
    return NextResponse.json({
      ok: false,
      latency_ms: null,
      guilds: null,
      diagnostic: {
        state: timedOut ? 'timeout' : 'offline',
        httpStatus: timedOut ? 504 : 503,
        checkedAt,
        lastSuccessfulFetch: null,
        error: timedOut
          ? 'The bot API did not respond within 8 seconds.'
          : cause instanceof Error ? cause.message : 'The bot API could not be reached.',
      },
    }, { status: timedOut ? 504 : 503 })
  }
}
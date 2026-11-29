import { NextResponse } from 'next/server'
import { describeFetchError, fetchErrorCode, getBotApiTarget } from '@/lib/bot-api'

export const dynamic = 'force-dynamic'
export const maxDuration = 15

export async function GET() {
  const target = getBotApiTarget('/health')
  const checkedAt = new Date().toISOString()

  if (!target) {
    console.error('[Seiku API] BOT_API_URL is missing or invalid; expected an http(s) URL.')
    return NextResponse.json({
      ok: false,
      latency_ms: null,
      guilds: null,
      diagnostic: {
        state: 'configuration_error',
        httpStatus: null,
        checkedAt,
        lastSuccessfulFetch: null,
        upstream: null,
        error: 'BOT_API_URL is missing or is not a valid HTTP(S) URL.',
      },
    }, { status: 503 })
  }

  try {
    const response = await fetch(target.requestUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(12_000),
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
        upstream: target.safeTarget,
        error,
      },
    }, { status: response.status })
  } catch (cause) {
    const detail = describeFetchError(cause)
    const errorCode = fetchErrorCode(cause)
    const timedOut = errorCode === 'TIMEOUT' || errorCode === 'UND_ERR_CONNECT_TIMEOUT'
    console.error('[Seiku API] health request failed', JSON.stringify({
      target: target.safeTarget,
      error: detail,
    }))

    return NextResponse.json({
      ok: false,
      latency_ms: null,
      guilds: null,
      diagnostic: {
        state: timedOut ? 'timeout' : 'offline',
        httpStatus: timedOut ? 504 : 503,
        checkedAt,
        lastSuccessfulFetch: null,
        upstream: target.safeTarget,
        errorCode,
        error: timedOut
          ? `The bot API connection timed out${errorCode ? ` (${errorCode})` : ''}. Check the Vercel function logs for the socket-level cause.`
          : `The bot API request failed${errorCode ? ` (${errorCode})` : ''}. Check the Vercel function logs for the socket-level cause.`,
      },
    }, { status: timedOut ? 504 : 503 })
  }
}
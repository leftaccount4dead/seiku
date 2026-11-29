import fs from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'
import { describeFetchError, getBotApiTarget } from '@/lib/bot-api'

export const dynamic = 'force-dynamic'

export async function GET() {
  const target = getBotApiTarget('/commands')

  if (target) {
    try {
      const response = await fetch(target.requestUrl, {
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      })
      if (response.ok) {
        return NextResponse.json(await response.json(), {
          headers: { 'Cache-Control': 'no-store' },
        })
      }
      console.error('[Seiku API] commands endpoint returned a non-success status', JSON.stringify({
        target: target.safeTarget,
        status: response.status,
      }))
    } catch (cause) {
      console.error('[Seiku API] commands request failed', JSON.stringify({
        target: target.safeTarget,
        error: describeFetchError(cause),
      }))
      // Fall back to the generated catalog when the bot API is unavailable.
    }
  } else {
    console.error('[Seiku API] BOT_API_URL is missing or invalid; serving the saved command catalog.')
  }

  try {
    const filePath = path.join(process.cwd(), 'public', 'commands.json')
    const data = await fs.readFile(filePath, 'utf8')
    return NextResponse.json(JSON.parse(data), {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch {
    return NextResponse.json({ error: 'Command registry unavailable' }, { status: 503 })
  }
}
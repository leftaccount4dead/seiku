import fs from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const apiUrl = process.env.BOT_API_URL?.replace(/\/+$/, '')

  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl}/commands`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      })
      if (response.ok) {
        return NextResponse.json(await response.json(), {
          headers: { 'Cache-Control': 'no-store' },
        })
      }
    } catch {
      // Fall back to the generated catalog when the bot API is unavailable.
    }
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
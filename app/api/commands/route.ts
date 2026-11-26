import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const apiUrl = process.env.SEIKU_API_URL ?? 'http://127.0.0.1:8080'

  try {
    const response = await fetch(`${apiUrl.replace(/\/+$/, '')}/commands`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })
    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch {
    return NextResponse.json({ error: 'Seiku API unavailable' }, { status: 503 })
  }
}
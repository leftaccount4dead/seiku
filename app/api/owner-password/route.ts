import { createHmac, timingSafeEqual } from 'node:crypto'
import { and, eq, isNull, or, sql } from 'drizzle-orm'
import { hashPassword } from 'better-auth/crypto'
import { NextResponse } from 'next/server'
import { account, dashboardLoginAttempts, user } from '@/lib/db/schema'
import { db } from '@/lib/db'

export const runtime = 'nodejs'

const MAX_FAILURES = 5
const WINDOW_MS = 15 * 60 * 1000
const LOCKOUT_MS = 15 * 60 * 1000
const ownerPasswordEnvironment = {
  jah: 'OWNER_JAH_PASSWORD',
  admin: 'OWNER_ADMIN_PASSWORD',
} as const

function json(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

function matchesSecret(supplied: string, expected: string) {
  const suppliedBytes = Buffer.from(supplied)
  const expectedBytes = Buffer.from(expected)
  return suppliedBytes.length === expectedBytes.length && timingSafeEqual(suppliedBytes, expectedBytes)
}

function makeBucketKey(username: string, request: Request) {
  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret) throw new Error('Missing authentication secret')
  const address = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  return createHmac('sha256', secret).update(`${username}:${address}`).digest('hex')
}

async function isLocked(bucketKey: string) {
  const [attempt] = await db
    .select({ blockedUntil: dashboardLoginAttempts.blockedUntil })
    .from(dashboardLoginAttempts)
    .where(eq(dashboardLoginAttempts.bucketKey, bucketKey))
    .limit(1)
  return Boolean(attempt?.blockedUntil && attempt.blockedUntil.getTime() > Date.now())
}

async function recordFailure(bucketKey: string) {
  const now = new Date()
  const windowStart = new Date(now.getTime() - WINDOW_MS)
  const blockedUntil = new Date(now.getTime() + LOCKOUT_MS)

  await db
    .insert(dashboardLoginAttempts)
    .values({ bucketKey, failures: 1, windowStartedAt: now })
    .onConflictDoUpdate({
      target: dashboardLoginAttempts.bucketKey,
      set: {
        failures: sql`CASE WHEN ${dashboardLoginAttempts.windowStartedAt} < ${windowStart} THEN 1 ELSE ${dashboardLoginAttempts.failures} + 1 END`,
        windowStartedAt: sql`CASE WHEN ${dashboardLoginAttempts.windowStartedAt} < ${windowStart} THEN ${now} ELSE ${dashboardLoginAttempts.windowStartedAt} END`,
        blockedUntil: sql`CASE WHEN (CASE WHEN ${dashboardLoginAttempts.windowStartedAt} < ${windowStart} THEN 1 ELSE ${dashboardLoginAttempts.failures} + 1 END) >= ${MAX_FAILURES} THEN ${blockedUntil} ELSE NULL END`,
      },
    })
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json('Invalid sign-in details.', 400)
  }

  if (!body || typeof body !== 'object') return json('Invalid sign-in details.', 400)
  const input = body as Record<string, unknown>
  const username = typeof input.username === 'string' ? input.username.trim().toLowerCase() : ''
  const password = typeof input.password === 'string' ? input.password : ''

  if (!Object.hasOwn(ownerPasswordEnvironment, username) || password.length < 1 || password.length > 256) {
    return json('Invalid sign-in details.', 401)
  }

  const envName = ownerPasswordEnvironment[username as keyof typeof ownerPasswordEnvironment]
  const expectedPassword = process.env[envName]
  if (!expectedPassword || expectedPassword.length < 12) {
    return json('Owner sign-in is not configured.', 503)
  }

  const bucketKey = makeBucketKey(username, request)
  if (await isLocked(bucketKey)) return json('Too many attempts. Try again in 15 minutes.', 429)

  if (!matchesSecret(password, expectedPassword)) {
    await recordFailure(bucketKey)
    return json('Invalid sign-in details.', 401)
  }

  const [owner] = await db
    .select({ id: user.id })
    .from(user)
    .where(
      and(
        eq(user.username, username),
        eq(user.role, 'owner'),
        or(eq(user.banned, false), isNull(user.banned)),
      ),
    )
    .limit(1)

  if (!owner) {
    await recordFailure(bucketKey)
    return json('Invalid sign-in details.', 401)
  }

  const passwordHash = await hashPassword(expectedPassword)
  const updatedAccounts = await db
    .update(account)
    .set({ password: passwordHash, updatedAt: new Date() })
    .where(and(eq(account.userId, owner.id), eq(account.providerId, 'credential')))
    .returning({ id: account.id })

  if (updatedAccounts.length === 0) {
    return json('Owner account needs credential setup.', 503)
  }

  await db.delete(dashboardLoginAttempts).where(eq(dashboardLoginAttempts.bucketKey, bucketKey))
  return NextResponse.json({ ready: true }, { headers: { 'Cache-Control': 'no-store' } })
}

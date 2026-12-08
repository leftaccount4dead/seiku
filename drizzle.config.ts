import { defineConfig } from 'drizzle-kit'
import { existsSync } from 'node:fs'

// drizzle-kit does not read Next's .env.local on its own.
if (!process.env.DATABASE_URL && existsSync('.env.local')) {
  process.loadEnvFile('.env.local')
}

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL! },
})

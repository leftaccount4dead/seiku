import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL ?? 'http://localhost:3000',
  ),
  title: {
    default: 'Seiku — Discord bot for your community',
    template: '%s · Seiku',
  },
  description:
    'Run your Discord community with clearer moderation, server protection, AutoMod, tickets, music, and leveling—all with Seiku.',
  generator: 'v0.app',
  icons: {
    icon: '/seiku.png',
    apple: '/seiku.png',
  },
  openGraph: {
    title: 'Seiku — Discord bot for your community',
    description: 'Clearer moderation, server protection, AutoMod, tickets, music, and leveling for Discord communities.',
    images: ['/seiku.png'],
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#05080f',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark ${geist.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

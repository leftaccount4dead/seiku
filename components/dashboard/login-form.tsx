'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, LockKeyhole, ShieldCheck } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

export function LoginForm({ mode, supportUrl }: { mode: 'owner' | 'staff'; supportUrl?: string }) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setMessage('')

    const formData = new FormData(event.currentTarget)
    const username = String(formData.get('username') ?? '').trim().toLowerCase()
    const password = String(formData.get('password') ?? '')

    try {
      if (mode === 'owner') {
        const response = await fetch('/api/owner-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(typeof result.message === 'string' ? result.message : 'Invalid sign-in details.')
      }

      const result = await authClient.signIn.username({ username, password })
      if (result.error) throw new Error('Invalid sign-in details.')
      router.replace(mode === 'owner' ? '/owner' : '/staff')
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Invalid sign-in details.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const isOwner = mode === 'owner'

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <Card className={isOwner ? 'w-full max-w-sm border-border/80 bg-card shadow-xl shadow-black/20' : 'w-full max-w-md border-border/80 bg-card shadow-xl shadow-black/20'}>
        <CardHeader className="gap-4 px-6 pt-6">
          <Link href="/" className="inline-flex w-fit items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <ArrowLeft data-icon="inline-start" aria-hidden />
            Back to the main site
          </Link>
          <div aria-hidden className="flex size-10 items-center justify-center rounded-xl border border-border bg-secondary text-foreground">
            {isOwner ? <ShieldCheck className="size-4" /> : <LockKeyhole className="size-4" />}
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle className="text-xl font-semibold tracking-tight">{isOwner ? 'Owner sign in' : 'Staff sign in'}</CardTitle>
            <p className="text-sm leading-6 text-muted-foreground">
              {isOwner ? 'Owner usernames are jah and admin. Enter the matching password exactly as configured; passwords are case-sensitive.' : 'Use the username and password assigned to your staff account.'}
            </p>
          </div>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <form onSubmit={handleSubmit} aria-busy={isSubmitting} className="flex flex-col gap-5">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor={`${mode}-username`}>Username</FieldLabel>
                <Input id={`${mode}-username`} name="username" type="text" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required minLength={3} maxLength={30} />
              </Field>
              <Field>
                <FieldLabel htmlFor={`${mode}-password`}>Password</FieldLabel>
                <Input id={`${mode}-password`} name="password" type="password" autoComplete="current-password" required maxLength={256} />
              </Field>
            </FieldGroup>
            {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
            <Button type="submit" variant={isOwner ? 'secondary' : 'default'} disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
          <div className="mt-5 flex flex-col items-center gap-3 border-t border-border pt-4 text-sm">
            <Link href={isOwner ? '/login' : '/owner/login'} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              {isOwner ? 'Staff sign in' : 'Owner sign in'}
            </Link>
            {!isOwner && supportUrl && (
              <a href={supportUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                Contact the support server
                <ArrowUpRight data-icon="inline-end" aria-hidden />
              </a>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}

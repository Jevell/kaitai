'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { actions, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Card, DemoNotice, Field, PageHeading, PageShell, btnPrimary, inputClass } from '@/components/site/ui'

function safeNext(value: string | null) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/workstations'
}

export function AuthForm({ mode }: { mode: 'signup' | 'signin' }) {
  const { t } = useT()
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNext(params.get('next'))
  const isSignUp = mode === 'signup'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('demo@kaitai.example')
  const [password, setPassword] = useState('demo-password')
  const [error, setError] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const displayName = name.trim() || t.auth.sampleName
    if (!email.trim() || !password) {
      setError(t.auth.required)
      return
    }
    actions.signIn({ name: displayName, email: email.trim() })
    router.push(next)
  }

  const nextQuery = params.get('next') ? `?next=${encodeURIComponent(next)}` : ''

  return (
    <PageShell width="sm">
      <PageHeading
        title={isSignUp ? t.auth.signUpTitle : t.auth.signInTitle}
        desc={isSignUp ? t.auth.signUpDesc : t.auth.signInDesc}
      />
      <DemoNotice />
      <Card>
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          {isSignUp && (
            <Field id="name" label={t.auth.name}>
              <input
                id="name"
                className={inputClass}
                value={name}
                placeholder={t.auth.sampleName}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </Field>
          )}
          <Field id="email" label={t.auth.email}>
            <input
              id="email"
              type="email"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </Field>
          <Field id="password" label={t.auth.password}>
            <input
              id="password"
              type="password"
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              required
            />
          </Field>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <button type="submit" className={cn(btnPrimary, 'mt-2 w-full')}>
            {isSignUp ? t.auth.signUpButton : t.auth.signInButton}
          </button>
        </form>
      </Card>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isSignUp ? t.auth.haveAccount : t.auth.noAccount}{' '}
        <Link
          href={(isSignUp ? '/signin' : '/signup') + nextQuery}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {isSignUp ? t.nav.signIn : t.nav.signUp}
        </Link>
      </p>
    </PageShell>
  )
}

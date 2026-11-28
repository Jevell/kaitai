'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { actions, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import {
  Card,
  Field,
  PageHeading,
  PageShell,
  btnOutline,
  btnPrimary,
  inputClass,
} from '@/components/site/ui'

const RESEND_SECONDS = 60
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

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
  const [code, setCode] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  function sendCode() {
    const value = email.trim()
    if (!EMAIL_PATTERN.test(value)) {
      setError(t.auth.invalidEmail)
      return
    }
    setError('')
    setSentTo(value)
    setCountdown(RESEND_SECONDS)
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const displayName = name.trim() || t.auth.sampleName
    if (!email.trim() || !password) {
      setError(t.auth.required)
      return
    }
    if (isSignUp) {
      if (!sentTo || sentTo !== email.trim()) {
        setError(t.auth.codeFirst)
        return
      }
      if (!/^\d{6}$/.test(code)) {
        setError(t.auth.invalidCode)
        return
      }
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
          {isSignUp && (
            <Field id="code" label={t.auth.code}>
              <div className="flex gap-2">
                <input
                  id="code"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  className={cn(inputClass, 'tracking-[0.3em] placeholder:tracking-normal')}
                  value={code}
                  placeholder={t.auth.codePlaceholder}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  autoComplete="one-time-code"
                />
                <button
                  type="button"
                  onClick={sendCode}
                  disabled={countdown > 0}
                  className={cn(btnOutline, 'h-11 shrink-0 px-4 text-sm')}
                >
                  {countdown > 0
                    ? t.auth.resendIn(countdown)
                    : sentTo
                      ? t.auth.resendCode
                      : t.auth.sendCode}
                </button>
              </div>
              {sentTo && (
                <p role="status" className="text-xs text-muted-foreground">
                  {t.auth.codeSent(sentTo)}
                </p>
              )}
            </Field>
          )}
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

'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Info } from 'lucide-react'
import { actions, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Card, Field, PageHeading, PageShell, btnPrimary, inputClass } from '@/components/site/ui'

function safeNext(value: string | null) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/workstations'
}

export function AuthForm() {
  const { t } = useT()
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNext(params.get('next'))

  const [email, setEmail] = useState('demo@kaitai.example')
  const [password, setPassword] = useState('demo-password')
  const [error, setError] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError(t.auth.required)
      return
    }
    actions.signIn({ name: t.auth.sampleName, email: email.trim() })
    router.push(next)
  }

  return (
    <PageShell width="sm">
      <PageHeading title={t.auth.signInTitle} desc={t.auth.signInDesc} />
      <p
        role="note"
        className="mb-4 flex items-start gap-2 rounded-lg border border-primary/20 bg-accent px-3.5 py-2.5 text-sm text-accent-foreground"
      >
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {t.auth.activationNotice}
      </p>
      <Card>
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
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
              autoComplete="current-password"
              required
            />
          </Field>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <button type="submit" className={cn(btnPrimary, 'mt-2 w-full')}>
            {t.auth.signInButton}
          </button>
        </form>
      </Card>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t.auth.noDevice}{' '}
        <Link href="/choose" className="font-medium text-primary underline-offset-4 hover:underline">
          {t.auth.browseDevices}
        </Link>
      </p>
    </PageShell>
  )
}

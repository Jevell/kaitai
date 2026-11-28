'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Check, MapPin } from 'lucide-react'
import { APP_NAMES, REGIONS, isAppId, isRegionId, regionName } from '@/lib/data'
import { actions, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Card, DemoNotice, PageHeading, PageShell, btnPrimary } from '@/components/site/ui'

export function ChooseWorkstation() {
  const { t, lang } = useT()
  const s = useStore()
  const router = useRouter()
  const params = useSearchParams()
  const [error, setError] = useState('')

  const regionParam = params.get('region')
  const appParam = params.get('app')

  useEffect(() => {
    if (isRegionId(regionParam)) actions.setRegion(regionParam)
    if (isAppId(appParam)) actions.setPreferredApp(appParam)
  }, [regionParam, appParam])

  const selectedRegion = REGIONS.find((r) => r.id === s.region)
  const selected = selectedRegion?.stock ? s.region : null
  const selectedName = regionName(selected, lang)

  function confirm() {
    if (!selected) {
      setError(selectedRegion ? t.home.pricing.noStock : t.choose.pickRegion)
      return
    }
    if (!s.user) actions.signIn({ name: t.auth.sampleName, email: 'demo@kaitai.example' })
    actions.confirmWorkstation()
    router.push('/apps')
  }

  return (
    <PageShell width="lg">
      <PageHeading eyebrow={t.common.step(1, 3)} title={t.choose.title} desc={t.choose.desc} />
      <DemoNotice />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-sm font-medium">{t.choose.regionLabel}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {REGIONS.map((r) => {
              const active = selected === r.id
              return (
                <label
                  key={r.id}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl border bg-card p-4 transition has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-primary/25',
                    active ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-input',
                    !r.stock && 'cursor-not-allowed opacity-60',
                  )}
                >
                  <input
                    type="radio"
                    name="region"
                    value={r.id}
                    checked={active}
                    disabled={!r.stock}
                    onChange={() => {
                      actions.setRegion(r.id)
                      setError('')
                    }}
                    className="sr-only"
                  />
                  <MapPin className={cn('size-4', active ? 'text-primary' : 'text-muted-foreground')} aria-hidden="true" />
                  <span className="flex flex-1 flex-col">
                    <span className="font-medium">{r.name[lang]}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className={cn('size-1.5 rounded-full', r.stock ? 'bg-emerald-500' : 'bg-muted-foreground/40')} />
                      {r.stock ? t.pricing.available : t.pricing.soldOut}
                    </span>
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">{r.code}</span>
                  {active && <Check className="size-4 text-primary" aria-hidden="true" />}
                </label>
              )
            })}
          </div>
          <p className="text-sm text-muted-foreground">{t.pricing.deviceNote}</p>
        </fieldset>

        <Card className="flex h-fit flex-col gap-5 lg:sticky lg:top-24">
          <h2 className="font-semibold">{t.choose.summary}</h2>
          <dl className="flex flex-col divide-y divide-border text-sm">
            <Row label={t.pricing.deviceLocation} value={selectedName || '—'} />
            <Row label={t.choose.device} value={t.choose.deviceValue} />
            <Row label={t.choose.network} value={selected ? t.choose.networkValue(selectedName) : '—'} />
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">{t.choose.price}</dt>
              <dd className="font-medium">
                {selectedRegion?.stock ? `$${selectedRegion.monthly} ${t.home.pricing.perMonthShort}` : '—'}
              </dd>
            </div>
          </dl>
          {s.workstation && s.workstation.region !== selected && selected && (
            <p className="text-sm text-warning">{t.choose.replaceNote}</p>
          )}
          {!s.user && <p className="text-sm text-muted-foreground">{t.choose.accountNote}</p>}
          <p className="text-sm text-muted-foreground">{t.choose.forApp(APP_NAMES[s.preferredApp])}</p>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <button type="button" onClick={confirm} className={cn(btnPrimary, 'w-full')}>
            {t.choose.confirm}
          </button>
        </Card>
      </div>
    </PageShell>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}

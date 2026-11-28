'use client'

import Link from 'next/link'
import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { EmptyPanel, emptyActionClass } from '@/components/console/empty-panel'
import { AppIcon, Card, btnOutline } from '@/components/site/ui'
import { ConsoleHeading, ExpiryText, useNow } from '@/components/console/shell'
import { RenewAccountDialog } from '@/components/console/renew-dialogs'
import { APP_NAMES, CLAUDE_PLANS, regionName } from '@/lib/data'
import { purchasedAccounts, useStore, useT } from '@/lib/store'

export function AccountsView() {
  const { t, lang } = useT()
  const d = t.dash.accounts
  const s = useStore()
  const now = useNow()
  const [renewOpen, setRenewOpen] = useState(false)
  const accounts = purchasedAccounts(s)
  const device = s.workstation
    ? (s.deviceName ?? t.dash.device.defaultName(regionName(s.workstation.region, lang)))
    : null

  return (
    <>
      <ConsoleHeading title={d.title} desc={d.desc} />

      {accounts.length === 0 ? (
        <EmptyPanel
          icon={KeyRound}
          title={d.empty}
          desc={d.emptyDesc}
          action={
            <Link href="/choose" className={emptyActionClass}>
              {d.buy}
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {accounts.map((a) => {
            const plan = CLAUDE_PLANS.find((p) => p.id === a.plan)
            return (
              <li key={a.app}>
                <Card className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <AppIcon app={a.app} className="size-12 rounded-2xl text-lg" />
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold">{APP_NAMES[a.app]}</h2>
                      <p className="text-sm text-muted-foreground">{d.planValue(plan?.name ?? '')}</p>
                    </div>
                  </div>
                  <dl className="grid flex-1 gap-4 text-sm sm:grid-cols-2 md:max-w-md">
                    <div>
                      <dt className="text-xs text-muted-foreground">{d.expires}</dt>
                      <dd className="mt-1">
                        <ExpiryText expiresAt={a.expiresAt} now={now} />
                      </dd>
                    </div>
                    {device && (
                      <div className="min-w-0">
                        <dt className="text-xs text-muted-foreground">{d.bound}</dt>
                        <dd className="mt-1 truncate font-medium">{device}</dd>
                      </div>
                    )}
                  </dl>
                  <button type="button" onClick={() => setRenewOpen(true)} className={btnOutline}>
                    {d.renew}
                  </button>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <RenewAccountDialog open={renewOpen} onOpenChange={setRenewOpen} />
    </>
  )
}

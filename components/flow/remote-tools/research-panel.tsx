'use client'

import { ExternalLink, FlaskConical } from 'lucide-react'
import { actions, useStore, useT } from '@/lib/store'
import { ConnectRow, FlowSteps, PanelHeader, PromptBox, Section, Tip, flatOutline } from './shared'

export function ResearchPanel() {
  const { t } = useT()
  const d = t.dash.remote.research
  const s = useStore()

  return (
    <div className="flex flex-col gap-5">
      <PanelHeader icon={FlaskConical} title={d.title} desc={d.desc} />
      <FlowSteps steps={d.steps} />

      <Section title={d.account}>
        <ConnectRow
          kind="gdocs"
          name={d.account}
          desc={d.accountDesc}
          account={s.googleDocs}
          connectLabel={d.connect}
          onConnect={actions.connectGoogleDocs}
          onDisconnect={actions.disconnectGoogleDocs}
        />
        {s.googleDocs && (
          <a
            href="https://docs.google.com/document/u/0/"
            target="_blank"
            rel="noreferrer"
            className={`${flatOutline} mt-3`}
          >
            <ExternalLink aria-hidden="true" />
            {d.open}
          </a>
        )}
      </Section>

      <PromptBox id="research-prompt" text={d.prompt} />
      <Tip>{d.tip}</Tip>
    </div>
  )
}

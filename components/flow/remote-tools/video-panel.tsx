'use client'

import { Clapperboard } from 'lucide-react'
import { actions, useStore, useT } from '@/lib/store'
import { CodeBlock, ConnectRow, FlowSteps, PanelHeader, PromptBox, Section, Tip } from './shared'

export function VideoPanel() {
  const { t, lang } = useT()
  const d = t.dash.remote.video
  const s = useStore()
  const folders = lang === 'zh' ? 'KaiTai/\n├─ 素材/   原始影片、音訊、字幕\n└─ 成品/   AI 輸出的剪輯結果' : 'KaiTai/\n├─ Source/   raw video, audio, subtitles\n└─ Output/   edited results from the AI'

  return (
    <div className="flex flex-col gap-5">
      <PanelHeader icon={Clapperboard} title={d.title} desc={d.desc} />
      <FlowSteps steps={d.steps} />

      <Section title={d.drives} desc={d.drivesDesc}>
        <div className="flex flex-col gap-4">
          <ConnectRow
            kind="gdrive"
            name={d.gdrive}
            desc={d.gdrive}
            account={s.drives.gdrive}
            connectLabel={t.dash.remote.common.connect}
            onConnect={() => actions.connectDrive('gdrive')}
            onDisconnect={() => actions.disconnectDrive('gdrive')}
          />
          <div className="h-px bg-border" aria-hidden="true" />
          <ConnectRow
            kind="dropbox"
            name={d.dropbox}
            desc={d.dropbox}
            account={s.drives.dropbox}
            connectLabel={t.dash.remote.common.connect}
            onConnect={() => actions.connectDrive('dropbox')}
            onDisconnect={() => actions.disconnectDrive('dropbox')}
          />
        </div>
      </Section>

      <section>
        <h4 className="mb-2 text-sm font-semibold">{d.folders}</h4>
        <CodeBlock>{folders}</CodeBlock>
      </section>

      <PromptBox id="video-prompt" text={d.prompt} />
      <Tip>{d.tip}</Tip>
    </div>
  )
}

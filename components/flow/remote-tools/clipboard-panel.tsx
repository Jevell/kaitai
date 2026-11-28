'use client'

import { useState } from 'react'
import { Check, ClipboardPaste, Copy, Plus, Trash2 } from 'lucide-react'
import { inputClass } from '@/components/site/ui'
import { MAX_CLIPS, actions, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { PanelHeader, Section, Tip, flatOutline, flatPrimary, useCopy } from './shared'

export function ClipboardPanel() {
  const { t } = useT()
  const d = t.dash.remote.clipboard
  const c = t.dash.remote.common
  const s = useStore()
  const { copied, copy } = useCopy()
  const [text, setText] = useState('')
  const full = s.clips.length >= MAX_CLIPS

  function add() {
    if (!text.trim() || full) return
    actions.addClip(text)
    setText('')
  }

  return (
    <div className="flex flex-col gap-5">
      <PanelHeader icon={ClipboardPaste} title={d.title} desc={d.desc} />

      <Section title={d.add} desc={d.count(s.clips.length, MAX_CLIPS)}>
        <label htmlFor="clip-text" className="sr-only">
          {d.placeholder}
        </label>
        <textarea
          id="clip-text"
          value={text}
          rows={3}
          disabled={full}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) add()
          }}
          placeholder={d.placeholder}
          className={cn(inputClass, 'h-auto min-h-20 resize-y py-2.5 text-sm leading-relaxed disabled:opacity-60')}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {full ? <p className="text-[13px] text-warning">{d.full}</p> : <span />}
          <button type="button" onClick={add} disabled={!text.trim() || full} className={flatPrimary}>
            <Plus aria-hidden="true" />
            {d.add}
          </button>
        </div>
      </Section>

      {s.clips.length === 0 ? (
        <div className="rounded-xl border border-dashed border-input px-4 py-6 text-center">
          <p className="text-sm font-medium">{d.empty}</p>
          <p className="mt-1 text-sm text-muted-foreground">{d.emptyDesc}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {s.clips.map((clip) => (
            <li key={clip.id} className="flex items-start gap-3 rounded-xl border border-border p-3.5">
              <div className="min-w-0 flex-1">
                <p className="line-clamp-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{clip.text}</p>
                {clip.sentAt && (
                  <p role="status" className="mt-1.5 inline-flex items-center gap-1 text-xs text-success">
                    <Check className="size-3.5" aria-hidden="true" />
                    {d.sent}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button type="button" onClick={() => actions.sendClip(clip.id)} className={flatPrimary}>
                  {clip.sentAt ? d.resend : d.send}
                </button>
                <button
                  type="button"
                  onClick={() => copy(clip.id, clip.text)}
                  className={cn(flatOutline, 'w-9 px-0')}
                  aria-label={c.copy}
                  title={c.copy}
                >
                  {copied === clip.id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={() => actions.removeClip(clip.id)}
                  className={cn(flatOutline, 'w-9 px-0 hover:text-destructive')}
                  aria-label={d.remove}
                  title={d.remove}
                >
                  <Trash2 aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Tip>{d.tip}</Tip>
    </div>
  )
}

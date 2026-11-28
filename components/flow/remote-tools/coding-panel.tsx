'use client'

import { useState } from 'react'
import { Code2, FolderGit2, Plus, X } from 'lucide-react'
import { inputClass } from '@/components/site/ui'
import { actions, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { CodeBlock, ConnectRow, FlowSteps, PanelHeader, PromptBox, Section, Tip, flatInput, flatPrimary } from './shared'

const REPO_PATTERN = /^[\w.-]+\/[\w.-]+$/

export function CodingPanel() {
  const { t } = useT()
  const d = t.dash.remote.coding
  const s = useStore()
  const [repo, setRepo] = useState('')
  const [error, setError] = useState<string | null>(null)

  function add() {
    const value = repo.trim()
    if (!REPO_PATTERN.test(value)) return setError(d.invalid)
    if (s.repos.includes(value)) return setError(d.exists)
    actions.addRepo(value)
    setRepo('')
    setError(null)
  }

  const sample = s.repos[0] ?? 'owner/repo'

  return (
    <div className="flex flex-col gap-5">
      <PanelHeader icon={Code2} title={d.title} desc={d.desc} />
      <FlowSteps steps={d.steps} />

      <Section title={d.account}>
        <ConnectRow
          kind="github"
          name={d.account}
          desc={d.accountDesc}
          account={s.github ? d.accountName(s.github) : null}
          connectLabel={d.connect}
          onConnect={actions.connectGithub}
          onDisconnect={actions.disconnectGithub}
        />
      </Section>

      <Section title={d.repos}>
        {s.github && (
          <form
            className="mb-3 flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault()
              add()
            }}
          >
            <div className="min-w-0 flex-1">
              <label htmlFor="repo-input" className="sr-only">
                {d.repoPlaceholder}
              </label>
              <input
                id="repo-input"
                value={repo}
                onChange={(e) => {
                  setRepo(e.target.value)
                  setError(null)
                }}
                placeholder={d.repoPlaceholder}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'repo-error' : undefined}
                autoComplete="off"
                className={cn(inputClass, flatInput)}
              />
            </div>
            <button type="submit" disabled={!repo.trim()} className={flatPrimary}>
              <Plus aria-hidden="true" />
              {d.addRepo}
            </button>
          </form>
        )}
        {error && (
          <p id="repo-error" role="alert" className="mb-3 text-[13px] text-destructive">
            {error}
          </p>
        )}
        {s.repos.length === 0 ? (
          <div className="rounded-lg bg-muted/60 px-3.5 py-3">
            <p className="text-sm font-medium">{d.reposEmpty}</p>
            <p className="mt-0.5 text-[13px] text-muted-foreground">{d.reposEmptyDesc}</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {s.repos.map((r) => (
              <li key={r} className="flex items-center gap-2.5 rounded-lg bg-muted/60 px-3 py-2">
                <FolderGit2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate font-mono text-[13px]">{r}</span>
                <button
                  type="button"
                  onClick={() => actions.removeRepo(r)}
                  aria-label={d.removeRepo(r)}
                  className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-background hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <PromptBox id="coding-prompt" text={d.prompt(sample)} />

      <section>
        <h4 className="mb-2 text-sm font-semibold">{d.localTitle}</h4>
        <CodeBlock>{d.localCmd('ai/update')}</CodeBlock>
      </section>

      <Tip>{d.tip}</Tip>
    </div>
  )
}

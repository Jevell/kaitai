'use client'

import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { ArrowUp, Headset, Square, X } from 'lucide-react'
import { useT } from '@/lib/store'
import { cn } from '@/lib/utils'

const transport = new DefaultChatTransport({ api: '/api/support' })

export function SupportChat({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useT()
  const c = t.chat
  const [input, setInput] = useState('')
  const { messages, sendMessage, status, stop, error, regenerate } = useChat({ transport })
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages, status, open])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const submit = (text: string) => {
    const value = text.trim()
    if (!value || busy) return
    sendMessage({ text: value })
    setInput('')
  }

  const lastMessage = messages[messages.length - 1]
  const showTyping = status === 'submitted' || (status === 'streaming' && lastMessage?.role === 'user')

  return (
    <div
      role="dialog"
      aria-label={c.title}
      aria-hidden={!open}
      inert={!open}
      className={cn(
        'fixed bottom-3 right-3 z-50 flex h-[min(640px,calc(100dvh-1.5rem))] w-[calc(100vw-1.5rem)] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[0_24px_60px_-16px_rgb(14_27_61/0.35)] transition-all duration-200 sm:bottom-6 sm:right-6 sm:w-[400px]',
        open ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none translate-y-3 scale-95 opacity-0',
      )}
    >
      <div className="flex items-center gap-3 bg-foreground px-4 py-3.5 text-background">
        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-background/12">
          <Headset className="size-5" aria-hidden="true" />
          <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-foreground bg-success" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">{c.title}</p>
          <p className="truncate text-xs text-background/70">{c.online}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={c.close}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-background/80 transition-colors hover:bg-background/15 hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div ref={listRef} className="flex flex-1 flex-col gap-3 overflow-y-auto bg-secondary/50 px-4 py-4" aria-live="polite">
        <Bubble role="assistant">{c.greeting}</Bubble>

        {messages.length === 0 && (
          <div className="flex flex-col gap-2 pt-1">
            <p className="text-xs font-medium text-muted-foreground">{c.suggestionsLabel}</p>
            <div className="flex flex-wrap gap-2">
              {c.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => submit(s)}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => {
          const text = m.parts.map((p) => (p.type === 'text' ? p.text : '')).join('')
          if (!text) return null
          return (
            <Bubble key={m.id} role={m.role === 'user' ? 'user' : 'assistant'}>
              {text}
            </Bubble>
          )
        })}

        {showTyping && (
          <div className="flex" role="status">
            <span className="sr-only">{c.typing}</span>
            <span className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-card px-4 py-3 shadow-sm ring-1 ring-border" aria-hidden="true">
              {[0, 150, 300].map((d) => (
                <span
                  key={d}
                  className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
                  style={{ animationDelay: `${d}ms` }}
                />
              ))}
            </span>
          </div>
        )}

        {error && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
            <span>{c.error}</span>
            <button
              type="button"
              onClick={() => regenerate()}
              className="shrink-0 rounded-full bg-card px-3 py-1 font-medium text-foreground ring-1 ring-border transition-colors hover:bg-secondary"
            >
              {c.retry}
            </button>
          </div>
        )}
      </div>

      <div className="border-t border-border bg-card px-3 pb-2.5 pt-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit(input)
          }}
          className="flex items-end gap-2 rounded-3xl border border-border bg-background py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-primary/50"
        >
          <label htmlFor="support-chat-input" className="sr-only">
            {c.placeholder}
          </label>
          <textarea
            id="support-chat-input"
            ref={inputRef}
            value={input}
            rows={1}
            maxLength={1000}
            placeholder={c.placeholder}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault()
                submit(input)
              }
            }}
            className="max-h-28 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm leading-5 text-foreground outline-none placeholder:text-muted-foreground"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => stop()}
              aria-label={c.stop}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-colors hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Square className="size-3.5 fill-current" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label={c.send}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
            </button>
          )}
        </form>
        <p className="px-2 pt-2 text-center text-[11px] text-muted-foreground">
          {c.footer}{' '}
          <a href={c.emailHref} className="font-medium text-primary underline-offset-2 hover:underline">
            {c.email}
          </a>
        </p>
      </div>
    </div>
  )
}

function Bubble({ role, children }: { role: 'user' | 'assistant'; children: React.ReactNode }) {
  const isUser = role === 'user'
  return (
    <div className={cn('flex', isUser && 'justify-end')}>
      <p
        className={cn(
          'max-w-[85%] whitespace-pre-wrap break-words px-3.5 py-2.5 text-sm leading-relaxed',
          isUser
            ? 'rounded-2xl rounded-br-md bg-primary text-primary-foreground'
            : 'rounded-2xl rounded-bl-md bg-card text-foreground shadow-sm ring-1 ring-border',
        )}
      >
        {children}
      </p>
    </div>
  )
}

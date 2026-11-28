'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, inView] as const
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const [ref, inView] = useInView<HTMLDivElement>(0.15)
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'transition-all duration-700 ease-out',
        inView ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-6 opacity-0 blur-[2px]',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function SectionTitle({
  eyebrow,
  titleA,
  titleB,
  desc,
  align = 'center',
  as: Tag = 'h2',
}: {
  eyebrow?: string
  titleA: string
  titleB?: string
  desc?: string
  align?: 'center' | 'left'
  as?: 'h1' | 'h2'
}) {
  return (
    <Reveal
      className={cn('flex flex-col gap-4', align === 'center' ? 'items-center text-center' : 'items-start text-left')}
    >
      {eyebrow && (
        <span className="inline-flex h-7 items-center rounded-full border border-border bg-card px-3 text-xs font-medium text-muted-foreground">
          {eyebrow}
        </span>
      )}
      <Tag className="text-balance text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
        {titleA}
        {titleB && <span className="text-gradient">{titleB}</span>}
      </Tag>
      {desc && <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground md:text-lg">{desc}</p>}
    </Reveal>
  )
}

import { cn } from '@/lib/utils'

export function SectionHeading({
  eyebrow,
  title,
  desc,
  tone = 'light',
}: {
  eyebrow: string
  title: string
  desc?: string
  tone?: 'light' | 'dark'
}) {
  const dark = tone === 'dark'
  return (
    <div className="mb-10 flex max-w-2xl flex-col gap-3">
      <p className={cn('text-sm font-medium', dark ? 'text-[#a9bcff]' : 'text-primary')}>{eyebrow}</p>
      <h2
        className={cn(
          'text-balance text-3xl font-semibold tracking-tight md:text-4xl',
          dark ? 'text-white' : 'text-foreground',
        )}
      >
        {title}
      </h2>
      {desc && (
        <p className={cn('text-pretty text-lg leading-relaxed', dark ? 'text-white/70' : 'text-muted-foreground')}>
          {desc}
        </p>
      )}
    </div>
  )
}

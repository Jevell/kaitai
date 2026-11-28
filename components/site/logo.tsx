import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={cn('size-8', className)}>
      <rect width="32" height="32" rx="8" className="fill-foreground" />
      <path d="M9 7v18" stroke="white" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M13 16l9-8.5v17L13 16z" className="fill-primary" />
      <path
        d="M13 16l9-8.5M13 16l9 8.5"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

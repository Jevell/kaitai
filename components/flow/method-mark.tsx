import { CreditCard, MessageCircle } from 'lucide-react'
import type { PaymentMethodId } from '@/lib/data'
import { cn } from '@/lib/utils'

export const METHOD_COLORS: Record<PaymentMethodId, string> = {
  wechat: '#07c160',
  alipay: '#1677ff',
  card: '#1d2433',
  paypal: '#003087',
}

export function MethodMark({ method, className }: { method: PaymentMethodId; className?: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: METHOD_COLORS[method] }}
      className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white', className)}
    >
      {method === 'wechat' && <MessageCircle className="size-5 fill-white" />}
      {method === 'alipay' && <span className="text-lg leading-none">支</span>}
      {method === 'card' && <CreditCard className="size-5" />}
      {method === 'paypal' && <span className="italic">P</span>}
    </span>
  )
}

import type { Metadata } from 'next'
import { Checkout } from '@/components/flow/checkout'

export const metadata: Metadata = { title: '確認訂單與付款 · 開台 KaiTai' }

export default function CheckoutPage() {
  return <Checkout />
}

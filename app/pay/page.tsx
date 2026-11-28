import type { Metadata } from 'next'
import { PayScreen } from '@/components/flow/pay-screen'

export const metadata: Metadata = { title: '結帳 · 開台 KaiTai' }

export default function PayPage() {
  return <PayScreen />
}

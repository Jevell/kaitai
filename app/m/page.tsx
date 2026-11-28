import { Suspense } from 'react'
import type { Metadata, Viewport } from 'next'
import { MobileRemote } from '@/components/mobile/mobile-remote'

export const metadata: Metadata = {
  title: '開台 KaiTai — 移動端操作',
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: '#0e1b3d',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function MobilePage() {
  return (
    <Suspense fallback={<main className="min-h-dvh flex-1 bg-foreground" />}>
      <MobileRemote />
    </Suspense>
  )
}

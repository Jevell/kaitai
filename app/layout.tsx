import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Noto_Sans_TC } from 'next/font/google'
import { LangSync } from '@/components/site/lang-sync'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const notoTC = Noto_Sans_TC({ weight: ['400', '500', '700'], variable: '--font-noto-tc', preload: false })

export const metadata: Metadata = {
  title: '開台 KaiTai — 你的專屬遠端 AI 工作站',
  description:
    '在固定的工作環境裡，用 Claude 寫程式、用 Gemini 整理研究。專屬 iOS 裝置與當地行動網路，美國、英國、德國、日本、馬來西亞。',
  generator: 'v0.app',
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#f4f6f9',
  colorScheme: 'light',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-Hant" className={`${geist.variable} ${geistMono.variable} ${notoTC.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <LangSync />
        <SiteHeader />
        <div className="flex flex-1 flex-col">{children}</div>
        <SiteFooter />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

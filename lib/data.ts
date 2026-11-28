import type { Lang } from './i18n'

export type RegionId = 'us' | 'uk' | 'de' | 'jp' | 'my'
export type AppId = 'claude' | 'gemini'

export const REGIONS: {
  id: RegionId
  code: string
  tz: string
  name: Record<Lang, string>
  stock: boolean
  monthly: number
}[] = [
  { id: 'us', code: 'US', tz: 'America/New_York', name: { zh: '美國', en: 'United States' }, stock: true, monthly: 129 },
  { id: 'uk', code: 'UK', tz: 'Europe/London', name: { zh: '英國', en: 'United Kingdom' }, stock: false, monthly: 139 },
  { id: 'de', code: 'DE', tz: 'Europe/Berlin', name: { zh: '德國', en: 'Germany' }, stock: true, monthly: 119 },
  { id: 'jp', code: 'JP', tz: 'Asia/Tokyo', name: { zh: '日本', en: 'Japan' }, stock: true, monthly: 149 },
  { id: 'my', code: 'MY', tz: 'Asia/Kuala_Lumpur', name: { zh: '馬來西亞', en: 'Malaysia' }, stock: true, monthly: 99 },
]

export type RentalTerm = 'month' | 'quarter'

export const RENTAL_MONTHS: Record<RentalTerm, number> = { month: 1, quarter: 3 }

// 季度租用折扣（示例值，正式價格公布後在此調整）
export const QUARTER_DISCOUNT = 0.85

// 會員僅支援月度付費（示例價格，美元）
export const CLAUDE_PLANS = [
  { id: 'pro', name: 'Pro', monthly: 20 },
  { id: 'max5x', name: 'Max 5x', monthly: 100 },
  { id: 'max20x', name: 'Max 20x', monthly: 200 },
] as const

export type ClaudePlanId = (typeof CLAUDE_PLANS)[number]['id']

export function deviceTotal(monthly: number, term: RentalTerm) {
  const months = RENTAL_MONTHS[term]
  return Math.round(monthly * months * (term === 'quarter' ? QUARTER_DISCOUNT : 1))
}

// 桌面橋接獨立加購（示例價格，美元／月），按設備剩餘天數折算
export const BRIDGE_MONTHLY = 29

export function bridgePrice(daysLeft: number) {
  return Math.max(1, Math.ceil((BRIDGE_MONTHLY * Math.max(daysLeft, 0)) / 30))
}

export const PAYMENT_METHODS = ['wechat', 'alipay', 'card', 'paypal'] as const

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]

export const APP_IDS: AppId[] = ['claude', 'gemini']

export const APP_NAMES: Record<AppId, string> = {
  claude: 'Claude',
  gemini: 'Gemini',
}

export function regionName(id: RegionId | null | undefined, lang: Lang) {
  return REGIONS.find((r) => r.id === id)?.name[lang] ?? ''
}

export function isRegionId(value: string | null | undefined): value is RegionId {
  return REGIONS.some((r) => r.id === value)
}

export function isAppId(value: string | null | undefined): value is AppId {
  return value === 'claude' || value === 'gemini'
}

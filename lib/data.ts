import type { Lang } from './i18n'

export type RegionId = 'us' | 'uk' | 'de' | 'jp' | 'my'
export type AppId = 'claude' | 'gemini'

export const REGIONS: { id: RegionId; code: string; name: Record<Lang, string> }[] = [
  { id: 'us', code: 'US', name: { zh: '美國', en: 'United States' } },
  { id: 'uk', code: 'UK', name: { zh: '英國', en: 'United Kingdom' } },
  { id: 'de', code: 'DE', name: { zh: '德國', en: 'Germany' } },
  { id: 'jp', code: 'JP', name: { zh: '日本', en: 'Japan' } },
  { id: 'my', code: 'MY', name: { zh: '馬來西亞', en: 'Malaysia' } },
]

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

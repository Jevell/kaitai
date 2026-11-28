import type { RegionId } from './data'

export const MIN_KEY = 6
export const MAX_KEY = 20
export const MAX_ATTEMPTS = 5
export const LOCK_SECONDS = 30

export function newToken() {
  const bytes = new Uint8Array(9)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

// 示範環境沒有後端：連結只攜帶密鑰的雜湊值，手機端輸入密鑰後在本機比對。
export async function keyDigest(token: string, key: string) {
  const data = new TextEncoder().encode(`${token}:${key}`)
  if (globalThis.crypto?.subtle) {
    const buffer = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 32)
  }
  let h = 5381
  for (const byte of data) h = ((h << 5) + h + byte) >>> 0
  return h.toString(16).padStart(8, '0').repeat(4)
}

export function mobileUrl(origin: string, token: string, region: RegionId, digest: string) {
  const params = new URLSearchParams({ t: token, r: region, v: digest })
  return `${origin}/m?${params.toString()}`
}

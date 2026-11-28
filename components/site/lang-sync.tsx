'use client'

import { useEffect } from 'react'
import { useStore } from '@/lib/store'

export function LangSync() {
  const { lang } = useStore()
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en'
  }, [lang])
  return null
}

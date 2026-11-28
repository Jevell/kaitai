'use client'

import { useSyncExternalStore } from 'react'
import { dictionaries, type Lang } from './i18n'
import type { AppId, ClaudePlanId, PaymentMethodId, RegionId, RentalTerm } from './data'

export type HostStatus = 'none' | 'connected' | 'offline' | 'disconnected'

export type Host = {
  name: string
  address: string
  port: string
  username: string
  folder: string
}

export type Workflow = {
  id: string
  app: AppId
  task: string
  expected: string
  hostLinked: boolean
  updatedAt: number
}

export type Draft = {
  id?: string
  app: AppId
  task: string
  expected: string
}

export type OrderConfig = {
  term: RentalTerm
  needMember: boolean
  plan: ClaudePlanId
}

export type Purchase = {
  id: string
  email: string
  method: PaymentMethodId
  region: RegionId
  term: RentalTerm
  needMember: boolean
  plan: ClaudePlanId
  total: number
  createdAt: number
  paidAt: number | null
}

export type State = {
  lang: Lang
  user: { name: string; email: string } | null
  region: RegionId | null
  order: OrderConfig
  purchase: Purchase | null
  preferredApp: AppId
  workstation: { region: RegionId; createdAt: number } | null
  apps: AppId[]
  appSignedIn: Record<AppId, boolean>
  host: Host | null
  hostStatus: HostStatus
  draft: Draft | null
  workflows: Workflow[]
}

const STORAGE_KEY = 'kaitai-demo-v1'

const initialState: State = {
  lang: 'zh',
  user: null,
  region: null,
  order: { term: 'month', needMember: false, plan: 'pro' },
  purchase: null,
  preferredApp: 'claude',
  workstation: null,
  apps: [],
  appSignedIn: { claude: false, gemini: false },
  host: null,
  hostStatus: 'none',
  draft: null,
  workflows: [],
}

let state: State = initialState
let loaded = false
const listeners = new Set<() => void>()

function ensureLoaded() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) state = { ...initialState, ...JSON.parse(raw) }
  } catch {
    state = initialState
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  ensureLoaded()
  return state
}

function getServerSnapshot() {
  return initialState
}

export function update(updater: (s: State) => Partial<State>) {
  ensureLoaded()
  state = { ...state, ...updater(state) }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {}
  listeners.forEach((l) => l())
}

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

const noopSubscribe = () => () => {}

export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
}

export function useT() {
  const { lang } = useStore()
  return { t: dictionaries[lang], lang }
}

export function newId() {
  return Math.random().toString(36).slice(2, 10)
}

export const actions = {
  setLang: (lang: Lang) => update(() => ({ lang })),
  toggleLang: () => update((s) => ({ lang: s.lang === 'zh' ? 'en' : 'zh' })),
  signIn: (user: { name: string; email: string }) => update(() => ({ user })),
  signOut: () => update(() => ({ user: null })),
  setRegion: (region: RegionId) => update(() => ({ region })),
  setPreferredApp: (preferredApp: AppId) => update(() => ({ preferredApp })),
  setOrder: (patch: Partial<OrderConfig>) => update((s) => ({ order: { ...s.order, ...patch } })),
  placeOrder: (input: Pick<Purchase, 'email' | 'method' | 'region' | 'total'>) =>
    update((s) => ({
      purchase: {
        ...input,
        id: `KT-${newId().toUpperCase()}`,
        term: s.order.term,
        needMember: s.order.needMember,
        plan: s.order.plan,
        createdAt: Date.now(),
        paidAt: null,
      },
    })),
  setPurchaseMethod: (method: PaymentMethodId) =>
    update((s) => (s.purchase && !s.purchase.paidAt ? { purchase: { ...s.purchase, method } } : {})),
  completePurchase: () =>
    update((s) => {
      if (!s.purchase || s.purchase.paidAt) return {}
      const now = Date.now()
      const apps: AppId[] = s.purchase.needMember ? ['claude'] : ['claude', 'gemini']
      return {
        purchase: { ...s.purchase, paidAt: now },
        region: s.purchase.region,
        workstation: { region: s.purchase.region, createdAt: now },
        apps,
        preferredApp: apps[0],
        draft: { app: apps[0], task: '', expected: '' },
      }
    }),
  setDraft: (patch: Partial<Draft>) =>
    update((s) => ({
      draft: { app: s.preferredApp, task: '', expected: '', ...s.draft, ...patch },
    })),
  signInApp: (app: AppId) => update((s) => ({ appSignedIn: { ...s.appSignedIn, [app]: true } })),
  setHost: (host: Host, hostStatus: HostStatus) => update(() => ({ host, hostStatus })),
  setHostStatus: (hostStatus: HostStatus) => update(() => ({ hostStatus })),
  saveWorkflow: () => {
    let saved = false
    update((s) => {
      if (!s.draft) return {}
      const workflow: Workflow = {
        id: s.draft.id ?? newId(),
        app: s.draft.app,
        task: s.draft.task.trim(),
        expected: s.draft.expected.trim(),
        hostLinked: s.draft.app === 'claude' && s.hostStatus === 'connected',
        updatedAt: Date.now(),
      }
      saved = true
      return {
        workflows: [workflow, ...s.workflows.filter((w) => w.id !== workflow.id)],
        draft: null,
        preferredApp: workflow.app,
      }
    })
    return saved
  },
  resumeWorkflow: (w: Workflow) =>
    update(() => ({
      draft: { id: w.id, app: w.app, task: w.task, expected: w.expected },
      preferredApp: w.app,
    })),
  startNewWorkflow: (app: AppId) => update(() => ({ draft: { app, task: '', expected: '' }, preferredApp: app })),
}

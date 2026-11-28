'use client'

import { useSyncExternalStore } from 'react'
import { dictionaries, type Lang } from './i18n'
import {
  CLAUDE_PLANS,
  REGIONS,
  RENTAL_MONTHS,
  deviceTotal,
  type AppId,
  type ClaudePlanId,
  type PaymentMethodId,
  type RegionId,
  type RentalTerm,
} from './data'

export type TicketKind = 'fault' | 'billing' | 'account' | 'other'
export type TicketStatus = 'open' | 'processing' | 'resolved'

export type Ticket = {
  id: string
  kind: TicketKind
  title: string
  desc: string
  device: string | null
  status: TicketStatus
  createdAt: number
}

export type OrderKind = 'new' | 'renewDevice' | 'renewAccount'

export type OrderRecord = {
  id: string
  kind: OrderKind
  method: PaymentMethodId
  total: number
  createdAt: number
  region: RegionId
  term: RentalTerm | null
  plan: ClaudePlanId | null
}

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
  deviceName: string | null
  restartEndsAt: number | null
  deviceMonthsAdded: number
  accountMonthsAdded: number
  orders: OrderRecord[]
  tickets: Ticket[]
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
  deviceName: null,
  restartEndsAt: null,
  deviceMonthsAdded: 0,
  accountMonthsAdded: 0,
  orders: [],
  tickets: [],
}

// 重啟實際約需 5–10 分鐘；此處縮短為數秒，方便預覽時看到狀態切換。
export const RESTART_SIMULATION_MS = 12_000

export function addMonths(timestamp: number, months: number) {
  const d = new Date(timestamp)
  d.setMonth(d.getMonth() + months)
  return d.getTime()
}

export function deviceExpiry(s: State) {
  if (!s.workstation) return null
  const base = s.purchase ? RENTAL_MONTHS[s.purchase.term] : 1
  return addMonths(s.workstation.createdAt, base + s.deviceMonthsAdded)
}

export type PurchasedAccount = { app: AppId; plan: ClaudePlanId; expiresAt: number }

export function purchasedAccounts(s: State): PurchasedAccount[] {
  if (!s.workstation || !s.purchase?.paidAt || !s.purchase.needMember) return []
  return [{ app: 'claude', plan: s.purchase.plan, expiresAt: addMonths(s.workstation.createdAt, 1 + s.accountMonthsAdded) }]
}

export function orderRecords(s: State): OrderRecord[] {
  const list = [...s.orders]
  const p = s.purchase
  if (p?.paidAt && !list.some((o) => o.id === p.id)) {
    list.push({
      id: p.id,
      kind: 'new',
      method: p.method,
      total: p.total,
      createdAt: p.paidAt,
      region: p.region,
      term: p.term,
      plan: p.needMember ? p.plan : null,
    })
  }
  return list.sort((a, b) => b.createdAt - a.createdAt)
}

export function isRestarting(s: State, now: number) {
  return s.restartEndsAt !== null && now < s.restartEndsAt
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
  renameDevice: (name: string) => update(() => ({ deviceName: name.trim() || null })),
  restartDevice: () => update(() => ({ restartEndsAt: Date.now() + RESTART_SIMULATION_MS })),
  renewDevice: (term: RentalTerm) =>
    update((s) => {
      if (!s.workstation) return {}
      const region = REGIONS.find((r) => r.id === s.workstation!.region)
      if (!region) return {}
      const record: OrderRecord = {
        id: `KT-${newId().toUpperCase()}`,
        kind: 'renewDevice',
        method: s.purchase?.method ?? 'card',
        total: deviceTotal(region.monthly, term),
        createdAt: Date.now(),
        region: region.id,
        term,
        plan: null,
      }
      return { deviceMonthsAdded: s.deviceMonthsAdded + RENTAL_MONTHS[term], orders: [...s.orders, record] }
    }),
  renewAccount: () =>
    update((s) => {
      const account = purchasedAccounts(s)[0]
      if (!account || !s.workstation) return {}
      const plan = CLAUDE_PLANS.find((p) => p.id === account.plan)
      const record: OrderRecord = {
        id: `KT-${newId().toUpperCase()}`,
        kind: 'renewAccount',
        method: s.purchase?.method ?? 'card',
        total: plan?.monthly ?? 0,
        createdAt: Date.now(),
        region: s.workstation.region,
        term: null,
        plan: account.plan,
      }
      return { accountMonthsAdded: s.accountMonthsAdded + 1, orders: [...s.orders, record] }
    }),
  createTicket: (input: Pick<Ticket, 'kind' | 'title' | 'desc' | 'device'>) =>
    update((s) => ({
      tickets: [
        { ...input, id: `TK-${newId().toUpperCase()}`, status: 'open', createdAt: Date.now() },
        ...s.tickets,
      ],
    })),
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

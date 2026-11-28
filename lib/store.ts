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

export type OrderKind = 'new' | 'renewDevice' | 'renewAccount' | 'addonBridge'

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

export type Clip = { id: string; text: string; createdAt: number; sentAt: number | null }

export type Bridge = {
  active: boolean
  activatedAt: number | null
  configured: boolean
  host: string
  port: string
  username: string
  projects: string[]
}

export type MobileAccess = {
  enabled: boolean
  token: string
  digest: string
  key: string
  updatedAt: number | null
}

export const MAX_CLIPS = 8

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
  clips: Clip[]
  github: string | null
  repos: string[]
  googleDocs: string | null
  drives: { gdrive: string | null; dropbox: string | null }
  bridge: Bridge
  mobile: Record<string, MobileAccess>
}

export function deviceId(s: Pick<State, 'workstation'>) {
  return s.workstation ? `ws-${s.workstation.createdAt}` : null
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
  clips: [],
  github: null,
  repos: [],
  googleDocs: null,
  drives: { gdrive: null, dropbox: null },
  bridge: { active: false, activatedAt: null, configured: false, host: '', port: '22', username: '', projects: [] },
  mobile: {},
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
    if (raw) {
      const saved = JSON.parse(raw)
      state = { ...initialState, ...saved }
      // 舊版把移動端設定存成單一物件，改為依設備編號分開保存。
      if (saved.mobile && 'enabled' in saved.mobile) {
        const id = deviceId(state)
        state.mobile = id && saved.mobile.token ? { [id]: saved.mobile } : {}
      }
    }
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
  addClip: (text: string) =>
    update((s) => {
      const value = text.trim()
      if (!value || s.clips.length >= MAX_CLIPS) return {}
      return { clips: [{ id: newId(), text: value, createdAt: Date.now(), sentAt: null }, ...s.clips] }
    }),
  removeClip: (id: string) => update((s) => ({ clips: s.clips.filter((c) => c.id !== id) })),
  sendClip: (id: string) =>
    update((s) => ({ clips: s.clips.map((c) => (c.id === id ? { ...c, sentAt: Date.now() } : c)) })),
  connectGithub: () => update((s) => ({ github: s.user?.name || 'demo' })),
  disconnectGithub: () => update(() => ({ github: null, repos: [] })),
  addRepo: (repo: string) => update((s) => (s.repos.includes(repo) ? {} : { repos: [...s.repos, repo] })),
  removeRepo: (repo: string) => update((s) => ({ repos: s.repos.filter((r) => r !== repo) })),
  connectGoogleDocs: () => update((s) => ({ googleDocs: s.user?.email || 'demo@example.com' })),
  disconnectGoogleDocs: () => update(() => ({ googleDocs: null })),
  connectDrive: (kind: 'gdrive' | 'dropbox') =>
    update((s) => ({ drives: { ...s.drives, [kind]: s.user?.email || 'demo@example.com' } })),
  disconnectDrive: (kind: 'gdrive' | 'dropbox') => update((s) => ({ drives: { ...s.drives, [kind]: null } })),
  activateBridge: (total: number) =>
    update((s) => {
      if (!s.workstation || s.bridge.active) return {}
      const record: OrderRecord = {
        id: `KT-${newId().toUpperCase()}`,
        kind: 'addonBridge',
        method: s.purchase?.method ?? 'card',
        total,
        createdAt: Date.now(),
        region: s.workstation.region,
        term: null,
        plan: null,
      }
      return { bridge: { ...s.bridge, active: true, activatedAt: Date.now() }, orders: [...s.orders, record] }
    }),
  saveBridge: (config: Pick<Bridge, 'host' | 'port' | 'username' | 'projects'>) =>
    update((s) => ({ bridge: { ...s.bridge, ...config, configured: true } })),
  enableMobile: (id: string, input: Pick<MobileAccess, 'token' | 'digest' | 'key'>) =>
    update((s) => ({ mobile: { ...s.mobile, [id]: { ...input, enabled: true, updatedAt: Date.now() } } })),
  disableMobile: (id: string) =>
    update((s) => (s.mobile[id] ? { mobile: { ...s.mobile, [id]: { ...s.mobile[id], enabled: false } } } : {})),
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

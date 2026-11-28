'use client'

import { CLAUDE_PLANS, REGIONS, deviceTotal } from './data'
import { useStore } from './store'

export function useOrder() {
  const { region: stored, order } = useStore()
  const region = REGIONS.find((r) => r.id === stored && r.stock) ?? REGIONS.find((r) => r.id === 'jp') ?? REGIONS[0]
  const planInfo = CLAUDE_PLANS.find((p) => p.id === order.plan) ?? CLAUDE_PLANS[0]
  const device = deviceTotal(region.monthly, order.term)
  const member = order.needMember ? planInfo.monthly : 0

  return {
    region,
    term: order.term,
    needMember: order.needMember,
    plan: order.plan,
    planInfo,
    device,
    member,
    total: device + member,
  }
}

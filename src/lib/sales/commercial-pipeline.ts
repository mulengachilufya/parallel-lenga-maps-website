import type { ProspectFollowUp } from './prospect-follow-up'
import type { Delivery } from './resilience-research'

export const titles = {
  growth: 'Individual growth',
  deal: 'Commercial data deals',
  supply: 'Data supply partners',
  adoption: 'Adoption partners',
} as const

export type Kind = keyof typeof titles
export type Workspace = 'sales' | 'partners'
export const workspaceKinds = {
  sales: ['growth', 'deal'],
  partners: ['supply', 'adoption'],
} as const satisfies Record<Workspace, readonly Kind[]>

export const statuses = ['Planned', 'In progress', 'Review', 'Complete', 'Paused', 'Archived'] as const
export type Status = typeof statuses[number]

export const growthMetrics = [
  ['visits', 'Site visits'], ['signups', 'Signups'], ['datasetUses', 'First dataset uses'],
  ['checkoutStarts', 'Checkout starts'], ['verifiedPayments', 'Verified first purchases'],
  ['repeatPurchases', 'Repeat purchases'],
] as const
type Metric = typeof growthMetrics[number][0]

export type Growth = {
  channel: string
  source: string
  period: string
  evidence: string
  metrics: Partial<Record<Metric, number>>
}

export type Pledge = { buyer: string; confirmedTerms: string }
export type Deal = {
  supplierId: string
  delivery?: Delivery
  followUp?: ProspectFollowUp
  specification: string
  license: string
  quote: string
  supplierCost: number | null
  deliveryCost: number | null
  buyerPrice: number | null
  targetMargin: number | null
  sampleApproved: boolean
  distributionApproved: boolean
  pledges: Pledge[]
}

export type Partner = { contact: string; agreement: string }
type Details = { growth: Growth; deal: Deal; supply: Partner; adoption: Partner }
export type Draft<K extends Kind> = K extends Kind ? {
  kind: K
  name: string
  status: Status
  next_step: string
  details: Details[K]
} : never
export type Entry<K extends Kind = Kind> = K extends Kind
  ? Draft<K> & { id: string; revision: number }
  : never

const defaults: Details = {
  growth: { channel: '', source: '', period: '', evidence: '', metrics: {} },
  deal: {
    supplierId: '', delivery: 'licensed', specification: '', license: '', quote: '', supplierCost: null,
    deliveryCost: null, buyerPrice: null, targetMargin: null, sampleApproved: false,
    distributionApproved: false, pledges: [],
  },
  supply: { contact: '', agreement: '' },
  adoption: { contact: '', agreement: '' },
}

export function newDraft<K extends Kind>(kind: K): Draft<K> {
  return { kind, name: '', status: 'Planned', next_step: '', details: defaults[kind] } as Draft<K>
}

export function dealTerms(deal: Deal) {
  const terms = [deal.supplierId, deal.specification.trim(), deal.license.trim(), deal.quote.trim(), deal.buyerPrice]
  if (deal.delivery && deal.delivery !== 'licensed') terms.push(deal.delivery)
  return JSON.stringify(terms)
}

export function hasDealTerms(deal: Deal) {
  const supplierRequired = (deal.delivery ?? 'licensed') === 'licensed'
  return (!supplierRequired || !!deal.supplierId) && Boolean(
    deal.specification.trim() && deal.license.trim() && deal.quote.trim() && (deal.buyerPrice ?? 0) > 0,
  )
}

export function dealSummary(deal: Deal) {
  const terms = dealTerms(deal)
  const confirmed = new Set(deal.pledges
    .filter((pledge) => pledge.buyer.trim() && pledge.confirmedTerms === terms)
    .map((pledge) => pledge.buyer.trim().toLowerCase())).size
  const cost = deal.supplierCost === null || deal.deliveryCost === null
    ? null
    : Math.round((deal.supplierCost + deal.deliveryCost) * 100)
  const price = deal.buyerPrice === null ? 0 : Math.round(deal.buyerPrice * 100)
  const margin = deal.targetMargin
  // Scale the margin in basis points to keep the buyer threshold exact.
  const contribution = price * (10_000 - Math.round((margin ?? 0) * 100))
  const minimum = cost === null || margin === null || contribution <= 0
    ? null
    : Math.max(1, Math.ceil(cost * 10_000 / contribution))
  const revenue = confirmed * price
  return {
    confirmed,
    minimum,
    profit: cost === null || !price ? null : (revenue - cost) / 100,
    margin: cost === null || !revenue ? null : (revenue - cost) / revenue * 100,
    ready: minimum !== null && confirmed >= minimum && deal.sampleApproved &&
      deal.distributionApproved && hasDealTerms(deal),
  }
}

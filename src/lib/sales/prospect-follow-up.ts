export const activeProspectLimit = 40
export const outreachOutcomes = [
  'Contacted', 'No reply', 'Replied', 'Meeting booked', 'Proposal sent', 'Won', 'Lost',
] as const

export type OutreachOutcome = typeof outreachOutcomes[number]
export const outreachChannels = ['Email', 'LinkedIn', 'Phone', 'Meeting', 'Other'] as const

export type OutreachActivity = {
  id: string
  date: string
  outcome: OutreachOutcome
  channel: typeof outreachChannels[number]
  note: string
  contact?: string
}

export type ProspectFollowUp = {
  contact: string
  due: string
  history: OutreachActivity[]
}

export const emptyFollowUp: ProspectFollowUp = { contact: '', due: '', history: [] }

export const isActiveProspect = (status: string) =>
  status === 'Planned' || status === 'In progress' || status === 'Review'

export const lastOutreach = (followUp: ProspectFollowUp = emptyFollowUp) => followUp.history.at(-1)

export function prospectDate(date: Date) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Lusaka', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date)
  return ['year', 'month', 'day'].map((type) => parts.find((part) => part.type === type)?.value).join('-')
}

export function validProspectDate(date: unknown): date is string {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const timestamp = Date.parse(date)
  return !Number.isNaN(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date
}

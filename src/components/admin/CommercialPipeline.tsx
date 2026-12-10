'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { api } from '@/lib/sales/client'
import { type Delivery, type ResearchBrief } from '@/lib/sales/resilience-research'
import { activeProspectLimit, isActiveProspect, lastOutreach, prospectDate } from '@/lib/sales/prospect-follow-up'
import { ProspectEditor, ProspectQueueNav, ProspectSummary, type QueueView } from './ProspectFollowUp'
import ResilienceResearch, { DistributionSources } from './ResilienceResearch'
import {
  dealSummary, dealTerms, growthMetrics, hasDealTerms, newDraft, statuses, titles, workspaceKinds,
  type Deal, type Entry, type Growth, type Kind, type Status, type Workspace,
} from '@/lib/sales/commercial-pipeline'

type Supplier = Pick<Entry<'supply'>, 'id' | 'name' | 'status'>
type Payload = { entries: Entry[]; suppliers: Supplier[] }
const endpoint = '/api/admin/commercial-pipeline'
const field = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm'
const primary = 'rounded-lg bg-[#0D2B45] px-3.5 py-2 text-sm font-semibold text-white disabled:opacity-50'
const secondary = 'rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50'

const info = {
  growth: { description: 'Track where GIS users discover Lenga Maps and what they do on the way to a $5 purchase.', add: 'Add experiment', name: 'Experiment name' },
  deal: { description: 'Track funded GIS, remote sensing, mapping, data infrastructure and AI intelligence work.', add: 'Add opportunity', name: 'Opportunity name' },
  supply: { description: 'Providers of specialist data with terms for licensing and redistribution.', add: 'Add data supplier', name: 'Provider name' },
  adoption: { description: 'Organizations that adopt Lenga Maps in a recurring workflow, course, or formal agreement.', add: 'Add adoption partner', name: 'Organization name' },
}

function Label({ children, text }: { children: ReactNode; text: string }) {
  return <label className="block space-y-1 text-sm font-medium text-gray-700"><span>{text}</span>{children}</label>
}

function TextField({ label, value, onChange, max = 160, required = false, multiline = false }: {
  label: string; value: string; onChange: (value: string) => void; max?: number; required?: boolean; multiline?: boolean
}) {
  return <Label text={label}>{multiline
    ? <textarea className={field} rows={3} value={value} onChange={(event) => onChange(event.target.value)} maxLength={max} required={required} />
    : <input className={field} value={value} onChange={(event) => onChange(event.target.value)} maxLength={max} required={required} />}
  </Label>
}

function NumberField({ label, value, onChange, whole = false, max = 1e8 }: {
  label: string; value: number | null; onChange: (value: number | null) => void; whole?: boolean; max?: number
}) {
  return <Label text={label}>
    <input className={field} type="number" min={0} max={max} step={whole ? 1 : 0.01} value={value ?? ''}
      onChange={(event) => onChange(Number.isFinite(event.target.valueAsNumber) ? event.target.valueAsNumber : null)} />
  </Label>
}

function GrowthFields({ growth, set }: { growth: Growth; set: (value: Growth) => void }) {
  return <>
    <div className="grid gap-4 sm:grid-cols-3">
      <TextField label="Distribution channel" value={growth.channel} onChange={(channel) => set({ ...growth, channel })} required />
      <TextField label="Discovery source" value={growth.source} onChange={(source) => set({ ...growth, source })} />
      <TextField label="Measurement period" value={growth.period} onChange={(period) => set({ ...growth, period })} />
    </div>
    <TextField label="Observations and evidence" value={growth.evidence} onChange={(evidence) => set({ ...growth, evidence })} max={4000} multiline />
  </>
}

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const stageLabels = {
  catalog: ['Buyer decision', 'Catalog sample and rights', 'Buyer commitments', 'Delivery review'],
  licensed: ['Dataset scope', 'Supplier terms', 'Buyer pledges', 'Purchase review'],
  infrastructure: ['Owner and workflow', 'Inputs and service terms', 'Buyer approval', 'Delivery review'],
  project: ['Buyer brief', 'Delivery team and inputs', 'Bid or agreement', 'Delivery review'],
}
const deliveryLabels = {
  catalog: 'Existing dataset or analysis',
  licensed: 'Specialist data from a supplier',
  infrastructure: 'Recurring data infrastructure',
  project: 'End-to-end project delivery',
}
const economics = [
  ['supplierCost', 'Supplier cost (USD)'], ['deliveryCost', 'Preparation and delivery (USD)'],
  ['buyerPrice', 'Price per buyer (USD)'], ['targetMargin', 'Target gross margin (%)'],
] as const

function DealFields({ deal, set, suppliers }: { deal: Deal; set: (value: Deal) => void; suppliers: Supplier[] }) {
  const terms = dealTerms(deal)
  const summary = dealSummary(deal)
  const termsComplete = hasDealTerms(deal)
  const delivery = deal.delivery ?? 'licensed'
  const stages = stageLabels[delivery]
  return <>
    <Label text="Delivery model">
      <select className={field} value={delivery}
        onChange={(event) => set({ ...deal, delivery: event.target.value as Delivery, sampleApproved: false, distributionApproved: false })}>
        {Object.entries(deliveryLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </Label>
    <ol aria-label="Deal value chain" className="grid gap-2 sm:grid-cols-4">
      {stages.map((stage, index) => (
        <li key={stage} className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-[#0D2B45]">
          {stage}{index < stages.length - 1 && <span aria-hidden="true" className="text-slate-500">→</span>}
        </li>
      ))}
    </ol>
    <TextField label={delivery === 'infrastructure' ? 'Workflow, refresh schedule and acceptance criteria' : 'Deliverables and acceptance criteria'} value={deal.specification} max={2000} multiline
      onChange={(specification) => set({ ...deal, specification, sampleApproved: false, distributionApproved: false })} />
    <div className="grid gap-4 sm:grid-cols-2">
      <Label text={delivery === 'licensed' ? "Data supply partner" : "Data supply partner (if needed)"}>
        <select className={field} value={deal.supplierId}
          onChange={(event) => set({ ...deal, supplierId: event.target.value, sampleApproved: false, distributionApproved: false })}>
          <option value="">Select a supplier</option>
          {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>
            {supplier.name}{supplier.status === 'Archived' ? ' (archived)' : ''}
          </option>)}
        </select>
      </Label>
      <TextField label={delivery === 'catalog' ? 'Delivery quote and assumptions' :
        delivery === 'infrastructure' ? 'Setup price, recurring fees and service term' :
        delivery === 'project' ? 'Bid price, subcontractors and commercial assumptions' : 'Supplier quote and conditions'} value={deal.quote} max={2000} multiline onChange={(quote) => set({ ...deal, quote, sampleApproved: false, distributionApproved: false })} />
    </div>
    <TextField label="Buyer license and data-use terms" value={deal.license} max={2000} multiline
      onChange={(license) => set({ ...deal, license, distributionApproved: false })} />
    {delivery === 'infrastructure' && <p className="text-sm text-gray-600">Use the same service term for costs and per-buyer revenue. Include hosting, updates and support in delivery costs.</p>}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {economics.map(([key, label]) => <NumberField key={key} label={key === 'supplierCost' && delivery !== 'licensed' ? 'External data costs (USD)' : label} value={deal[key]}
        max={key === 'targetMargin' ? 99.99 : undefined} onChange={(value) => set({ ...deal, [key]: value })} />)}
    </div>
    <div className="flex flex-wrap gap-4 text-sm">
      <label className="flex gap-2"><input type="checkbox" checked={deal.sampleApproved}
        onChange={(event) => set({ ...deal, sampleApproved: event.target.checked })} /> Sample meets buyer specifications</label>
      <label className="flex gap-2"><input type="checkbox" checked={deal.distributionApproved}
        onChange={(event) => set({ ...deal, distributionApproved: event.target.checked })} /> Redistribution rights checked</label>
    </div>
    <div className="space-y-3 rounded-lg border p-4">
      <h3 className="text-sm font-semibold">Conditional buyer pledges</h3>
      {deal.pledges.map((pledge, index) => (
        <div key={index} className="grid gap-2 sm:grid-cols-2 sm:items-end">
          <TextField label={`Buyer ${index + 1}`} value={pledge.buyer} onChange={(buyer) => set({
            ...deal, pledges: deal.pledges.map((entry, i) => i === index ? { buyer, confirmedTerms: '' } : entry),
          })} />
          <label className="flex items-center gap-2 py-2 text-sm">
            <input type="checkbox" checked={termsComplete && pledge.confirmedTerms === terms} disabled={!termsComplete || !pledge.buyer.trim()}
              onChange={(event) => set({
                ...deal, pledges: deal.pledges.map((entry, i) => i === index
                  ? { ...entry, confirmedTerms: event.target.checked ? terms : '' } : entry),
              })} />
            {pledge.confirmedTerms && pledge.confirmedTerms !== terms ? 'Reconfirm after terms changed' : 'Buyer pledged on these terms'}
          </label>
        </div>
      ))}
      <button type="button" className={secondary} disabled={deal.pledges.length >= 50}
        onClick={() => set({ ...deal, pledges: [...deal.pledges, { buyer: '', confirmedTerms: '' }] })}>Add buyer</button>
    </div>
    <div className="rounded-lg bg-slate-50 p-4 text-sm" aria-live="polite">
      <p className="font-semibold">{summary.ready ? (delivery === 'licensed' ? 'Ready for purchase review' : 'Ready for delivery review') : 'Review conditions pending'}</p>
      <dl className="mt-2 grid gap-2 sm:grid-cols-4">
        <div><dt>Confirmed buyers</dt><dd className="font-semibold">{summary.confirmed}</dd></div>
        <div><dt>Buyers needed at target margin</dt><dd className="font-semibold">{summary.minimum ?? '—'}</dd></div>
        <div><dt>Projected gross profit</dt><dd className="font-semibold">{summary.profit === null ? '—' : money.format(summary.profit)}</dd></div>
        <div><dt>Projected gross margin</dt><dd className="font-semibold">{summary.margin === null ? '—' : `${summary.margin.toFixed(1)}%`}</dd></div>
      </dl>
    </div>
  </>
}

function EntrySummary({ entry }: { entry: Entry }) {
  if (entry.kind === 'growth') return <>
    <p className="text-sm font-medium text-gray-700">{[entry.details.channel, entry.details.source, entry.details.period].filter(Boolean).join(' · ')}</p>
    {entry.details.evidence && <p className="text-sm text-gray-600 whitespace-pre-wrap">{entry.details.evidence}</p>}
    {growthMetrics.some(([key]) => entry.details.metrics[key] !== undefined) && (
      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
        {growthMetrics.filter(([key]) => entry.details.metrics[key] !== undefined).map(([key, label]) => <div key={key}>
          <dt className="text-gray-600">{label}</dt><dd className="font-semibold">{entry.details.metrics[key]?.toLocaleString()}</dd>
        </div>)}
      </dl>
    )}
  </>
  if (entry.kind === 'deal') {
    const summary = dealSummary(entry.details)
    return <p className="text-sm text-gray-600">
      {summary.confirmed} confirmed {summary.confirmed === 1 ? 'buyer' : 'buyers'}
      {summary.minimum !== null && ` · ${summary.minimum} needed at target margin`}
      {summary.ready && ((entry.details.delivery ?? 'licensed') === 'licensed' ? ' · Ready for purchase review' : ' · Ready for delivery review')}
    </p>
  }
  return entry.details.agreement && <p className="text-sm text-gray-600 whitespace-pre-wrap">{entry.details.agreement}</p>
}

export default function CommercialPipeline({ workspace }: { workspace: Workspace }) {
  const [kind, setKind] = useState<Kind>(workspaceKinds[workspace][0])
  const [payload, setPayload] = useState<Payload>()
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [editor, setEditor] = useState<Entry>()
  const [busy, setBusy] = useState(false)
  const [showArchived, setShowArchived] = useState(false)
  const [queueView, setQueueView] = useState<QueueView>('Active')

  useEffect(() => {
    let active = true
    api<Payload>(`${endpoint}?workspace=${workspace}`)
      .then((data) => { if (active) setPayload(data) })
      .catch((error: Error) => { if (active) setLoadError(error.message) })
    return () => { active = false }
  }, [workspace])

  const editorHeading = useRef<HTMLLegendElement>(null)
  const editorId = editor?.id
  useEffect(() => {
    if (editorId) editorHeading.current?.focus()
  }, [editorId])

  async function save(draft: Entry, activity?: Record<string, FormDataEntryValue | null>) {
    setBusy(true)
    setSaveError('')
    try {
      const { entry } = await api<{ entry: Entry }>(endpoint, { method: 'POST', body: { ...draft, activity } })
      setPayload((previous) => previous && {
        ...previous, entries: [entry, ...previous.entries.filter((row) => row.id !== entry.id)],
      })
      setEditor(undefined)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save the entry.')
    } finally {
      setBusy(false)
    }
  }

  function openBrief(brief: ResearchBrief) {
    const saved = payload?.entries.find((entry) => entry.id === brief.entryId)
    const base = {
      id: brief.entryId, revision: 0, name: brief.organization, next_step: brief.next,
    }
    setSaveError('')
    if (saved) setEditor(saved)
    else if (brief.kind === 'deal') {
      const draft = newDraft('deal')
      setEditor({
        ...draft, ...base,
        status: brief.opportunity?.status === 'Watchlist' ? 'Paused' : draft.status,
        name: `${brief.organization} · ${brief.sector}`,
        details: {
          ...draft.details, delivery: brief.delivery,
          followUp: { contact: brief.contact, due: '', history: [] },
          specification: [
            brief.decision, brief.data, brief.spend, brief.gap, brief.opportunity?.route,
            brief.opportunity?.deadline && `Published deadline: ${brief.opportunity.deadline}`,
            `Research: ${brief.source}`,
          ].filter(Boolean).join('\n\n'),
        },
      })
    } else {
      setEditor({
        ...newDraft(brief.kind), ...base,
        details: { contact: brief.contact, agreement: [brief.data, brief.gap, brief.source].join('\n\n') },
      })
    }
  }

  const deals = payload?.entries.filter((entry): entry is Entry<'deal'> => entry.kind === 'deal') ?? []
  const active = deals.filter((entry) => isActiveProspect(entry.status)).length
  const fullQueue = kind === 'deal' && active >= activeProspectLimit
  const today = prospectDate(new Date())
  const queue = deals.filter((entry) => {
    if (queueView === 'All') return true
    if (queueView === 'Active') return isActiveProspect(entry.status)
    if (queueView === 'Due') {
      const due = entry.details.followUp?.due
      return isActiveProspect(entry.status) && !!due && due <= today
    }
    return lastOutreach(entry.details.followUp)?.outcome === queueView
  }).sort((a, b) => {
    const aDue = a.details.followUp?.due || '9999-12-31'
    const bDue = b.details.followUp?.due || '9999-12-31'
    return aDue.localeCompare(bDue)
  })
  const entries = kind === 'deal' ? queue
    : payload?.entries.filter((entry) => entry.kind === kind && (showArchived || entry.status !== 'Archived'))
  const metadata = info[kind]

  return <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 text-gray-900 sm:px-6 sm:py-8">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">{workspace === 'sales' ? 'Sales pipeline' : 'Partnerships'}</h1>
      <Link href={`/admin/${workspace}?view=outreach`} className="text-sm font-medium text-[#0D2B45] underline">Outreach history</Link>
    </header>
    {workspace === 'partners' && <nav aria-label="Pipeline views" className="flex flex-wrap gap-2 border-b">
      {workspaceKinds[workspace].map((option) => <button key={option} type="button" aria-pressed={kind === option}
        disabled={!!editor} onClick={() => setKind(option)}
        className={`border-b-2 px-3 py-2 text-sm font-semibold disabled:opacity-60 ${kind === option ? 'border-[#0D2B45] text-[#0D2B45]' : 'border-transparent text-gray-600'}`}>
        {titles[option]}
      </button>)}
    </nav>}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-gray-600">{metadata.description}</p>
      {payload && !editor && <button type="button" className={primary} disabled={fullQueue} onClick={() => { setSaveError(''); setEditor({ ...newDraft(kind), id: crypto.randomUUID(), revision: 0 }) }}>{metadata.add}</button>}
    </div>
    {payload && kind === 'deal' && <ProspectQueueNav active={active} view={queueView} onChange={setQueueView} />}
    {fullQueue && <p className="text-sm text-gray-600">Pause or close a prospect to free an active place.</p>}
    {loadError && <p role="alert" className="text-sm text-red-700">{loadError}</p>}
    {!payload && !loadError && <p role="status" className="text-sm text-gray-600">Loading pipeline…</p>}
    {payload && kind === 'growth' && <DistributionSources />}
    {editor && <form key={editor.id} className="rounded-xl border bg-white p-5"
      onSubmit={(event) => {
        event.preventDefault()
        if (busy) return
        const fields = new FormData(event.currentTarget)
        const activity = editor.kind === 'deal' ? {
          outcome: fields.get('activity-outcome'), channel: fields.get('activity-channel'),
          date: fields.get('activity-date'), note: fields.get('activity-note'),
        } : undefined
        void save(editor, activity)
      }}>
      <fieldset disabled={busy} className="space-y-4">
        <legend ref={editorHeading} tabIndex={-1} className="scroll-mt-24 px-1 font-semibold">{editor.revision > 0 ? `Edit ${editor.name || 'entry'}` : metadata.add}</legend>
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <TextField label={metadata.name} value={editor.name} required onChange={(name) => setEditor({ ...editor, name })} />
          <Label text="Status">
            <select className={field} value={editor.status} onChange={(event) => setEditor({ ...editor, status: event.target.value as Status })}>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </Label>
        </div>
        {editor.kind === 'growth' && <GrowthFields growth={editor.details}
          set={(details) => setEditor({ ...editor, details })} />}
        {editor.kind === 'deal' && <>
          <ProspectEditor followUp={editor.details.followUp}
            onChange={(followUp) => setEditor({ ...editor, details: { ...editor.details, followUp } })} />
          <details open={editor.revision === 0} className="space-y-4 rounded-lg border p-4">
            <summary className="cursor-pointer font-semibold">Deal scope, terms and pricing</summary>
            <DealFields deal={editor.details} suppliers={payload?.suppliers ?? []}
              set={(details) => setEditor({ ...editor, details })} />
          </details>
        </>}
        {(editor.kind === 'supply' || editor.kind === 'adoption') && <>
            <TextField label="Contact" value={editor.details.contact} max={300}
              onChange={(contact) => setEditor({ ...editor, details: { ...editor.details, contact } })} />
            <TextField label={kind === 'supply' ? 'Specialist datasets and licensing terms' : 'Adoption workflow and agreement'}
              value={editor.details.agreement} max={4000} multiline
              onChange={(agreement) => setEditor({ ...editor, details: { ...editor.details, agreement } })} />
        </>}
        <TextField label="Next action" value={editor.next_step} max={1000} onChange={(next_step) => setEditor({ ...editor, next_step })} />
        {saveError && <p role="alert" className="text-sm text-red-700">{saveError}</p>}
        <div className="flex gap-2">
          <button type="submit" className={primary}>{busy ? 'Saving…' : 'Save'}</button>
          <button type="button" className={secondary} onClick={() => setEditor(undefined)}>Cancel</button>
        </div>
      </fieldset>
    </form>}
    {payload && kind !== 'deal' && <label className="inline-flex items-center gap-2 text-sm text-gray-600">
      <input type="checkbox" checked={showArchived} onChange={(event) => setShowArchived(event.target.checked)} /> Show archived
    </label>}
    {payload && entries?.length === 0 && <p className="text-sm text-gray-600">No entries in this view.</p>}
    <div className="space-y-3">
      {entries?.map((entry) => <article key={entry.id} className="space-y-3 rounded-xl border bg-white p-5">
        <div className="flex items-start justify-between gap-3">
          <div><h2 className="font-semibold">{entry.name}</h2><p className="mt-1 text-xs text-gray-600">{entry.status}</p></div>
          <button type="button" className={secondary} disabled={!!editor} onClick={() => { setSaveError(''); setEditor(entry) }}>Edit<span className="sr-only"> {entry.name}</span></button>
        </div>
        {entry.kind === 'deal' && <ProspectSummary entry={entry} />}
        <EntrySummary entry={entry} />
        {entry.next_step && <p className="text-sm text-gray-700"><strong>Next action</strong> · {entry.next_step}</p>}
      </article>)}
    </div>
    {payload && kind !== 'growth' && <ResilienceResearch kind={kind} entries={payload.entries}
      disabled={!!editor} fullQueue={fullQueue} onOpen={openBrief} />}
  </main>
}

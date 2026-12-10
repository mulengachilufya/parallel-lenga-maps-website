'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/sales/client'
import {
  briefs, linkedinAnalytics, outreachDraft, pluginPage, researchDate,
  type ResearchBrief,
} from '@/lib/sales/resilience-research'
import { prospectDate } from '@/lib/sales/prospect-follow-up'
import type { Entry } from '@/lib/sales/commercial-pipeline'

const endpoint = '/api/admin/commercial-pipeline/research'
const action = 'rounded-lg border bg-white px-3 py-2 text-sm font-semibold text-[#0D2B45] hover:bg-slate-50 disabled:opacity-50'
const sourceLink = 'font-medium text-[#0D2B45] underline'
type CatalogResult = { id: string; name: string; count: number | null; source: string | null }
type Release = { version: string; downloads: number }

export function DistributionSources() {
  const [release, setRelease] = useState<Release | null | undefined>()
  useEffect(() => {
    let active = true
    api<{ release: Release | null }>(`${endpoint}?check=qgis`)
      .then((data) => { if (active) setRelease(data.release) })
      .catch(() => { if (active) setRelease(null) })
    return () => { active = false }
  }, [])

  return <section aria-label="Distribution signals" className="grid gap-3 sm:grid-cols-2">
    <article className="rounded-xl border bg-white p-4">
      <h2 className="text-sm font-semibold">QGIS repository downloads</h2>
      <p className="mt-2 text-sm text-gray-700" aria-live="polite">
        {release === undefined ? 'Checking the repository…' : release
          ? <><strong className="text-xl">{release.downloads.toLocaleString()}</strong> · Version {release.version}</>
          : 'Download count temporarily unavailable.'}
      </p>
      <a href={pluginPage} className={`${sourceLink} mt-2 inline-block text-sm`}>Official plugin listing</a>
    </article>
    <article className="rounded-xl border bg-white p-4">
      <h2 className="text-sm font-semibold">LinkedIn GIS group discovery</h2>
      <p className="mt-2 text-sm text-gray-700">Reposts require access to LinkedIn’s member analytics.</p>
      <a href={linkedinAnalytics} className={`${sourceLink} mt-2 inline-block text-sm`}>LinkedIn analytics guidance</a>
    </article>
  </section>
}

function DealGuide() {
  return <details className="rounded-xl border bg-white p-4">
    <summary className="cursor-pointer font-semibold">How to qualify and structure a deal</summary>
    <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-gray-700">
      <li><strong>Start with the decision owner.</strong> Find a published request or a buyer-confirmed statement of work. Check the funding, eligibility, submission deadline and acceptance criteria.</li>
      <li><strong>Test your catalog first.</strong> Match geography, time range, spatial resolution and updates. Verify terms and try a sample against the buyer’s normal method. Quote a scoped, paid delivery when the existing layers are sufficient.</li>
      <li><strong>Assemble the delivery team.</strong> Decide whether Lenga Maps can qualify as prime, join a bid, or own a defined subcontract. Confirm local specialists, equipment access, permissions, field costs and who signs off the result.</li>
      <li><strong>Price the data gap.</strong> Ask the custodian or provider for a representative sample and conditional quote. Confirm raw and derived sharing rights, territory, named users and quote expiry. Return to the buyer with written acceptance criteria, price and a conditional commitment. Review sufficient commitments before purchasing.</li>
      <li><strong>Quote infrastructure when the workflow repeats.</strong> Agree who supplies inputs, validates updates and gets access. Specify the format or API, refresh frequency, failure handling, uptime, data ownership, exit/export and the acceptance test. Separate setup and recurring service fees and calculate margin over a common term.</li>
      <li><strong>Choose the agreement after scope.</strong> A paid buyer needs a pilot statement of work or purchase order. A supplier needs written data-use or redistribution terms. For recurring adoption with an institutional sponsor, use an MOU to record roles, deliverables, timing and review. Get the relevant data and commercial terms in their own agreement.</li>
    </ol>
  </details>
}

function BriefDetail({ brief }: { brief: ResearchBrief }) {
  const [catalog, setCatalog] = useState<CatalogResult[]>()
  const country = brief.catalogCountry ?? 'Zambia'
  const [inbox, setInbox] = useState<{ email: string | null; pages: number }>()
  const [checkingCatalog, setCheckingCatalog] = useState(Boolean(brief.datasets?.length))
  const [checkingInbox, setCheckingInbox] = useState(false)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState(() => outreachDraft(brief))
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!brief.datasets?.length) return
    let active = true
    api<{ datasets: CatalogResult[] }>(`${endpoint}?check=catalog&id=${brief.id}`)
      .then(({ datasets }) => { if (active) setCatalog(datasets) })
      .catch(() => { if (active) setCatalog([]) })
      .finally(() => { if (active) setCheckingCatalog(false) })
    return () => { active = false }
  }, [brief])

  async function checkInbox() {
    setCheckingInbox(true)
    setError('')
    try {
      setInbox(await api<{ email: string | null; pages: number }>(`${endpoint}?check=inbox&id=${brief.id}`))
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not find an organization inbox.')
    } finally {
      setCheckingInbox(false)
    }
  }

  return <div className="mt-4 space-y-4">
    <dl className="grid gap-3 text-sm sm:grid-cols-2">
      <div><dt className="font-semibold">Decision to validate</dt><dd>{brief.decision}</dd></div>
      <div><dt className="font-semibold">Data and deliverable</dt><dd>{brief.data}</dd></div>
      <div><dt className="font-semibold">Gaps and conditions</dt><dd>{brief.gap}</dd></div>
      <div><dt className="font-semibold">First approach</dt><dd>{brief.contact}. {brief.next}
        {brief.contactSite && <> <a className={sourceLink} href={brief.contactSite}>Contact page</a></>}</dd></div>
    </dl>
    <div className="flex flex-wrap gap-2">
      {!brief.opportunity && <button type="button" className={action} disabled={checkingInbox}
        onClick={() => void checkInbox()}>{checkingInbox ? 'Looking for inbox…' : 'Find public organization inbox'}</button>}
    </div>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {checkingCatalog && <p className="text-sm" role="status">Checking {country}’s catalog…</p>}
    {catalog?.length === 0 && <p className="text-sm" role="status">{country} catalog check unavailable.</p>}
    {!!catalog?.length && <div aria-live="polite" className="rounded-lg bg-slate-50 p-3 text-sm">
      <p className="font-semibold">{country} catalog matches</p>
      <ul className="my-2 space-y-1">
        {catalog.map(({ id, name, count, source }) => <li key={id}>{name} · {count === null ? 'check unavailable' : count === 0 ? 'no file listed' : `${count} listed`}
          {source && <span className="text-gray-600"> · {source}</span>}</li>)}
      </ul>
      <p className="text-gray-600">Check coverage, dates, resolution, file access and licensing before quoting.</p>
    </div>}
    {inbox && <p className="text-sm" aria-live="polite">
      {inbox.email ? <>Published organization inbox · <a className={sourceLink} href={`mailto:${inbox.email}`}>{inbox.email}</a></>
        : inbox.pages ? 'No organization inbox found. Use the official site’s contact route.' : 'The official site could not be checked.'}
    </p>}
    <label className="block text-sm font-semibold">
      Outreach draft
      <textarea className="mt-1 w-full rounded-lg border border-gray-300 p-3 font-normal" rows={8} value={draft}
        onChange={(event) => { setDraft(event.target.value); setCopied(false) }} />
    </label>
    <button type="button" className={action} onClick={() => {
      navigator.clipboard.writeText(draft)
        .then(() => setCopied(true))
        .catch(() => setError('Clipboard unavailable. Select and copy the draft text.'))
    }}>{copied ? 'Copied' : 'Copy draft'}</button>
  </div>
}

function ResearchDetails({ brief }: { brief: ResearchBrief }) {
  const [loaded, setLoaded] = useState(false)
  return <details className="mt-3 text-gray-700" onToggle={(event) => {
    if (event.currentTarget.open && !loaded) setLoaded(true)
  }}>
    <summary className="cursor-pointer text-sm font-semibold">Research and outreach draft</summary>
    {loaded && <BriefDetail brief={brief} />}
  </details>
}

export default function ResilienceResearch({ kind, entries, disabled, fullQueue, onOpen }: {
  kind: ResearchBrief['kind']; entries: Entry[]; disabled: boolean; fullQueue: boolean
  onOpen: (brief: ResearchBrief) => void
}) {
  const matches = briefs.filter((brief) => brief.kind === kind)
  const ranked = matches.filter((brief) => brief.opportunity || brief.id === 'planet')
  const earlier = matches.filter((brief) => !ranked.includes(brief))

  function card(brief: ResearchBrief) {
    const saved = entries.some((entry) => entry.id === brief.entryId)
    const due = brief.opportunity?.deadline
    const expired = !!due && due < prospectDate(new Date())
    const status = expired ? 'Deadline passed' : brief.opportunity?.status ?? brief.priority
    return <article key={brief.id} className="rounded-xl border bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-gray-600">{[status, brief.region, brief.sector].filter(Boolean).join(' · ')}</p>
          <h3 className="font-semibold">{brief.organization}</h3>
        </div>
        <button type="button" className={action} disabled={disabled || ((fullQueue || expired) && !saved)} onClick={() => onOpen(brief)}>
          {saved ? 'Edit saved entry' : kind === 'deal' ? 'Review for active queue' : 'Start partner from brief'}
        </button>
      </div>
      {brief.opportunity && <p className="mt-2 text-sm text-gray-700">
        {brief.opportunity.route}{due && <> <strong>Published deadline</strong> · {due}</>}
      </p>}
      {brief.spend && <p className="mt-2 text-sm text-gray-700"><strong>Funding evidence</strong> · {brief.spend}</p>}
      <p className="mt-2 text-sm text-gray-700">{brief.reason} <a className={sourceLink} href={brief.source}>{brief.opportunity ? 'Official notice' : 'Organization source'}</a></p>
      <ResearchDetails brief={brief} />
    </article>
  }

  return <section aria-label="El Niño research" className="space-y-3">
    <div>
      <h2 className="text-lg font-bold">{kind === 'deal' ? 'Published buyer requests' : 'Partner research'}</h2>
      {kind === 'deal' && <p className="mt-1 text-sm text-gray-600">Checked {researchDate}. Confirm current deadlines and eligibility with the procurer before committing a bid.</p>}
    </div>
    <DealGuide />
    {ranked.map(card)}
    {earlier.length > 0 && <details className="rounded-xl border bg-white p-4">
      <summary className="cursor-pointer text-sm font-semibold">Background research ({earlier.length})</summary>
      <div className="mt-3 space-y-3">{earlier.map(card)}</div>
    </details>}
  </section>
}

'use client'

import type { ReactNode } from 'react'
import {
  activeProspectLimit, emptyFollowUp, lastOutreach, outreachChannels, outreachOutcomes,
  prospectDate, type ProspectFollowUp,
} from '@/lib/sales/prospect-follow-up'
import type { Entry } from '@/lib/sales/commercial-pipeline'

const field = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm'
export const queueViews = ['Active', 'Due', 'Won', 'Lost', 'All'] as const
export type QueueView = typeof queueViews[number]

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-1 text-sm font-medium"><span>{label}</span>{children}</label>
}

export function ProspectEditor({ followUp = emptyFollowUp, onChange }: {
  followUp?: ProspectFollowUp
  onChange: (followUp: ProspectFollowUp) => void
}) {
  return <fieldset className="space-y-3 rounded-lg border p-4">
    <legend className="px-1 text-sm font-semibold">Prospect follow-up</legend>
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Contact name or role">
        <input className={field} maxLength={300} value={followUp.contact}
          onChange={(event) => onChange({ ...followUp, contact: event.target.value })} />
      </Field>
      <Field label="Next follow-up date">
        <input className={field} type="date" value={followUp.due}
          onChange={(event) => onChange({ ...followUp, due: event.target.value })} />
      </Field>
    </div>
    <div className="space-y-3 rounded-lg bg-slate-50 p-3">
      <div>
        <p className="text-sm font-semibold">Log an approach or outcome</p>
        <p className="mt-1 text-xs text-gray-600">Choose an outcome to add it to the history when you save.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Outcome">
          <select className={field} name="activity-outcome" defaultValue="">
            <option value="">No new activity</option>
            {outreachOutcomes.map((outcome) => <option key={outcome}>{outcome}</option>)}
          </select>
        </Field>
        <Field label="Channel">
          <select className={field} name="activity-channel">
            {outreachChannels.map((channel) => <option key={channel}>{channel}</option>)}
          </select>
        </Field>
        <Field label="Date">
          <input className={field} type="date" name="activity-date" defaultValue={prospectDate(new Date())} />
        </Field>
      </div>
      <Field label="What happened or why the deal was lost">
        <textarea className={field} name="activity-note" rows={2} maxLength={1000} />
      </Field>
    </div>
  </fieldset>
}

export function ProspectSummary({ entry }: { entry: Entry<'deal'> }) {
  const followUp = entry.details.followUp ?? emptyFollowUp
  const last = lastOutreach(followUp)
  const date = followUp.due && followUp.due <= prospectDate(new Date())
  return <div className="space-y-2 text-sm">
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-gray-700">
      <span><strong>{last?.outcome ?? 'Not approached'}</strong>{last && ` · ${last.date}`}</span>
      {followUp.contact && <span>{followUp.contact}</span>}
      {followUp.due && <span className={date ? 'font-semibold text-amber-800' : ''}>Follow up {followUp.due}{date ? ' · Due' : ''}</span>}
    </p>
    {last?.note && <p className="text-gray-700">{last.note}</p>}
    {followUp.history.length > 0 && <details>
      <summary className="cursor-pointer font-medium">Outreach history ({followUp.history.length})</summary>
      <ol className="mt-2 space-y-2 border-l pl-3">
        {followUp.history.slice().reverse().map((item) => <li key={item.id}>
          <p><strong>{item.outcome}</strong> · {item.date} · {item.channel}{item.contact && ` · ${item.contact}`}</p>
          {item.note && <p className="text-gray-600">{item.note}</p>}
        </li>)}
      </ol>
    </details>}
  </div>
}

export function ProspectQueueNav({ active, view, onChange }: { active: number; view: QueueView; onChange: (view: QueueView) => void }) {
  return <div className="flex flex-wrap items-center justify-between gap-2">
    <p className="text-sm font-semibold">{active} of {activeProspectLimit} active prospects</p>
    <nav aria-label="Prospect filters" className="flex flex-wrap gap-1">
      {queueViews.map((option) => <button type="button" key={option} onClick={() => onChange(option)} aria-pressed={option === view}
        className={`rounded-lg border px-3 py-1.5 text-sm ${option === view ? 'bg-[#0D2B45] text-white' : 'bg-white'}`}>{option}</button>)}
    </nav>
  </div>
}

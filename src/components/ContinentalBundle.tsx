'use client'

import { useState } from 'react'
import { FileDown, Globe2, Loader2 } from 'lucide-react'
import { useDownloadGate } from '@/contexts/DownloadGateContext'
import { startDownload } from '@/components/DatasetReport'
import { track } from '@/lib/analytics'
import type { DatasetSlug } from '@/lib/pricing'

export default function ContinentalBundle({ datasetSlug }: { datasetSlug: DatasetSlug }) {
  const { user, openGate } = useDownloadGate()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  async function download() {
    setBusy(true)
    setMessage('')
    setError(false)
    track('continental_bundle_requested', { dataset: datasetSlug })
    try {
      const res = await fetch(`/api/datasets/${datasetSlug}/bundle`, { cache: 'no-store' })
      if (res.status === 401 || res.status === 403) {
        track('continental_bundle_gated', { dataset: datasetSlug, user_state: user?.userState ?? 'anonymous' })
        await openGate(datasetSlug)
        return
      }
      const body = await res.json().catch(() => null)
      if (res.status === 404 && body?.error === 'bundle_not_ready') {
        setMessage('The Africa-wide file is being prepared. Browse the available country files below.')
        return
      }
      if (!res.ok || typeof body?.bundle?.download_url !== 'string') throw new Error('The continental file could not be prepared. Try again.')
      startDownload(body.bundle.download_url)
      setMessage('Download started.')
    } catch (err) {
      setError(true)
      setMessage(err instanceof Error ? err.message : 'The continental file could not be prepared. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-navy"><Globe2 size={18} aria-hidden="true" /></span>
      <div className="min-w-[10rem] flex-1">
        <h2 className="text-sm font-semibold text-navy">Africa-wide file</h2>
        <p className="mt-0.5 text-xs text-slate-600">Available countries combined in one download.</p>
        {message && <p role={error ? 'alert' : 'status'} className={`mt-1 text-xs ${error ? 'text-red-700' : 'text-slate-600'}`}>{message}</p>}
      </div>
      <button type="button" disabled={busy} onClick={() => void download()}
        className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3 py-2 text-xs font-semibold text-white hover:bg-primary disabled:opacity-60">
        {busy ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <FileDown size={14} aria-hidden="true" />}
        {busy ? 'Preparing…' : 'Download bundle'}
      </button>
    </section>
  )
}

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowDownRight, ArrowRight, FileText, Layers3, Search, X } from 'lucide-react'
import Footer from '@/components/Footer'
import { DATASETS, sortDatasetsByTier, type Dataset } from '@/lib/supabase'
import { DATASET_FORMAT_LABELS, DATASET_FORMATS, datasetSection } from '@/lib/dataset-formats'
import { INDUSTRIES, IndustryChips, inIndustry } from '@/lib/industries'
import { datasetSearchText, matchesDatasetQuery } from '@/lib/dataset-search'
import styles from './catalog.module.css'

type Kind = 'gis' | 'reports'
type Filters = { kind: Kind; industry: string; query: string }
const defaults: Filters = { kind: 'gis', industry: 'all', query: '' }
const datasets = sortDatasetsByTier(DATASETS)
const searchable = new Map(datasets.map((dataset) => [dataset.id, datasetSearchText(dataset)]))

function readFilters(): Filters {
  const params = new URLSearchParams(window.location.search)
  const industry = params.get('industry')
  return {
    kind: params.get('type') === 'reports' ? 'reports' : 'gis',
    industry: INDUSTRIES.some((item) => item.key === industry) ? industry! : 'all',
    query: (params.get('q') ?? '').slice(0, 120),
  }
}

function Card({ dataset, index }: { dataset: Dataset; index: number }) {
  const section = datasetSection(dataset.id)
  if (!section) {
    return (
      <article className="rounded-xl border border-slate-200 bg-white px-4 py-3">
        <h2 className="font-display text-base font-bold text-navy">{dataset.name}</h2>
        <p className="mt-1 text-xs text-slate-600">Coming soon</p>
      </article>
    )
  }

  // The two river cards lead to the same files but show different river systems.
  const preview = dataset.id === 13 ? 'rivers-hydro' : section

  return (
    <Link href={`/datasets/${section}`} prefetch={false} className={styles.card}>
      <div className={styles.thumbnail}>
        <Image src={`/images/datasets/${preview}.webp?v=2`} alt="" width={200} height={200}
          loading={index < 9 ? 'eager' : 'lazy'} unoptimized />
      </div>
      <div className="min-w-0 flex-1 px-2.5 py-2 sm:px-3">
        <h2 className="font-display text-[15px] font-bold leading-tight text-navy">{dataset.name}</h2>
        <div className="mt-1.5 flex flex-wrap gap-x-1 gap-y-1">
          {DATASET_FORMATS[section].map((format) => <span key={format} className={styles.format}>{DATASET_FORMAT_LABELS[format]}</span>)}
        </div>
      </div>
      <ArrowDownRight aria-hidden="true" size={16} className={styles.arrow} />
    </Link>
  )
}

export default function DatasetsPage() {
  const [filters, setFilters] = useState(defaults)
  const { kind, industry, query } = filters

  useEffect(() => {
    const sync = () => setFilters(readFilters())
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch }
    setFilters(next)
    const url = new URL(window.location.href)
    next.kind === 'reports' ? url.searchParams.set('type', 'reports') : url.searchParams.delete('type')
    next.industry !== 'all' ? url.searchParams.set('industry', next.industry) : url.searchParams.delete('industry')
    next.query.trim() ? url.searchParams.set('q', next.query) : url.searchParams.delete('q')
    window.history.replaceState(null, '', url)
  }

  const shown = inIndustry(datasets, industry).filter((dataset) => matchesDatasetQuery(searchable.get(dataset.id) ?? '', query))

  return (
    <>
      <main className={`min-h-screen pb-14 pt-[5.5rem] sm:pt-[5.75rem] ${styles.surface}`}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <header className={styles.heading}>
            <h1 className="font-display text-[clamp(1.65rem,3vw,2.65rem)] font-bold leading-[1.08] tracking-tight text-navy">Download GIS data</h1>
            <p className="mt-1.5 text-xs text-slate-700 sm:text-sm">{datasets.length} datasets · 54 African countries</p>
          </header>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <div className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-white p-0.5" role="group" aria-label="Catalog type">
              {([['gis', 'GIS data', Layers3], ['reports', 'PDF reports', FileText]] as const).map(([key, label, Icon]) => (
                <button key={key} type="button" aria-pressed={kind === key} onClick={() => update({ kind: key })}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ${kind === key ? 'bg-navy text-white' : 'text-slate-700 hover:bg-slate-100'}`}>
                  <Icon size={14} aria-hidden="true" />{label}
                </button>
              ))}
            </div>
            {kind === 'gis' && <div className="relative min-w-[min(100%,15rem)] flex-1">
              <Search aria-hidden="true" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="search" aria-label="Search datasets" placeholder="Search datasets, e.g. groundwater, CHIRPS, GeoPackages"
                value={query} maxLength={120} onChange={(event) => update({ query: event.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-10 text-sm text-navy outline-none placeholder:text-slate-500 focus:border-primary focus:ring-1 focus:ring-primary [&::-webkit-search-cancel-button]:hidden" />
              {query && <button type="button" aria-label="Clear search" onClick={() => update({ query: '' })}
                className="absolute inset-y-0 right-0 grid w-9 place-items-center text-slate-600 hover:text-navy"><X size={16} /></button>}
            </div>}
          </div>

          {kind === 'gis' ? (
            <section aria-label="GIS datasets" className={`mt-2.5 ${styles.results}`}>
              <IndustryChips value={industry} onChange={(value) => update({ industry: value })} />
              <p className="mb-2 mt-0.5 text-[11px] font-medium text-slate-600" role="status">{shown.length} dataset{shown.length !== 1 ? 's' : ''}</p>
              {shown.length ? <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((dataset, index) => <Card key={dataset.id} dataset={dataset} index={index} />)}
              </div> : <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-700">
                <p>No datasets match this search and category.</p>
                <button type="button" onClick={() => update({ query: '', industry: 'all' })}
                  className="mt-2 font-semibold text-primary underline underline-offset-2">Clear filters</button>
              </div>}
            </section>
          ) : (
            <section aria-label="PDF reports" className="mt-4 flex max-w-3xl flex-wrap items-center gap-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <Image src="/images/datasets/country-profiles.webp?v=2" alt=""
                width={120} height={120} unoptimized className="rounded border border-slate-200" />
              <div className="min-w-56 flex-1">
                <h2 className="font-display text-xl font-bold text-navy">Country data profiles</h2>
                <span className={styles.format}>{DATASET_FORMAT_LABELS.PDF}</span>
                <Link href="/datasets/country-profiles" className="mt-2 flex w-fit items-center gap-2 text-sm font-semibold text-primary hover:underline">
                  Browse country reports <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </section>
          )}
          {(kind === 'reports' || shown.length > 0) && (
            <p className="mt-4 text-[11px] text-slate-600">
              Illustrative previews. Geographic outlines and waterways from{' '}
              <a className="underline underline-offset-2" href="https://www.naturalearthdata.com/">Natural Earth</a>.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

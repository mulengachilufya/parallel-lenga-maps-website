'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowDownRight, ArrowRight, FileText, Layers3, Search, X } from 'lucide-react'
import Footer from '@/components/Footer'
import { DATASETS, LIVE_DATASET_ROUTES, sortDatasetsByTier, type Dataset } from '@/lib/supabase'
import { INDUSTRIES, IndustryChips, inIndustry } from '@/lib/industries'
import { datasetSearchText, matchesDatasetQuery } from '@/lib/dataset-search'
import styles from './catalog.module.css'

type Kind = 'gis' | 'reports'
type Filters = { kind: Kind; industry: string; query: string }
const defaults: Filters = { kind: 'gis', industry: 'all', query: '' }
const datasets = sortDatasetsByTier(DATASETS)
const searchable = new Map(datasets.map((dataset) => [dataset.id, datasetSearchText(dataset)]))
const tiles = [
  { image: 'gis-s2_flats.webp', label: 'Sentinel-2' },
  { image: 'gis-lulc.webp', label: 'Land cover' },
  { image: 'gis-watersheds.webp', label: 'Catchments' },
]

function readFilters(): Filters {
  const params = new URLSearchParams(window.location.search)
  const industry = params.get('industry')
  return {
    kind: params.get('type') === 'reports' ? 'reports' : 'gis',
    industry: INDUSTRIES.some((item) => item.key === industry) ? industry! : 'all',
    query: (params.get('q') ?? '').slice(0, 120),
  }
}

function Card({ dataset }: { dataset: Dataset }) {
  const section = LIVE_DATASET_ROUTES[dataset.id]?.split('section=')[1]
  const contents = <>
    <div className="min-w-0">
      <p className="text-[11px] font-medium leading-none text-slate-600">{dataset.category}</p>
      <h2 className="mt-1.5 font-display text-[16px] font-bold leading-tight text-navy group-hover:text-primary">{dataset.name}</h2>
      <p className="mt-1 line-clamp-1 text-xs leading-snug text-slate-600">{dataset.description}</p>
      <p className="mt-2 line-clamp-1 text-[11px] font-medium leading-none text-slate-600">{dataset.format}</p>
    </div>
    {section
      ? <ArrowDownRight aria-hidden="true" size={17} className="mt-1 shrink-0 text-slate-500 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:translate-y-0.5 group-hover:text-navy" />
      : <span className="mt-1 shrink-0 text-[10px] text-slate-600">Coming soon</span>}
  </>
  const className = 'group flex min-h-[102px] items-start justify-between gap-2 rounded-lg border border-slate-200 border-l-[3px] bg-white px-3.5 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:transition-[border-color,background-color,box-shadow] hover:bg-[#fbfcfd] hover:shadow-sm'
  const style = { borderLeftColor: dataset.color }
  return section
    ? <Link href={`/datasets/${section}`} prefetch={false} className={className} style={style}>{contents}</Link>
    : <article className={className} style={style}>{contents}</article>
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
      <main className="min-h-screen bg-[#f5f6f7] pb-14 pt-[5.5rem] sm:pt-[5.75rem]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <header className="flex min-h-[94px] items-center justify-between gap-6 overflow-hidden rounded-xl border border-slate-200 bg-[#ecf1f2] pl-4 sm:pl-6">
            <div className="shrink-0 py-4">
              <h1 className="font-display text-[clamp(1.65rem,3vw,2.65rem)] font-bold leading-[1.08] tracking-tight text-navy">Download GIS data</h1>
              <p className="mt-2 text-xs text-slate-700 sm:text-sm">{datasets.length} datasets · 54 African countries</p>
            </div>
            <div aria-hidden="true" className="relative hidden h-[94px] w-[46%] sm:flex">
              {tiles.map((tile) => <div key={tile.image} className={`relative min-w-0 flex-1 overflow-hidden border-l border-white/80 first:border-0 ${styles.raster}`}>
                <Image src={`/images/mosaic/${tile.image}`} alt="" fill sizes="(min-width: 640px) 165px, 1px"
                  className="object-cover" />
                <span className="absolute bottom-2 left-2 rounded-sm bg-slate-950/75 px-1.5 py-0.5 text-[10px] font-medium text-white">{tile.label}</span>
              </div>)}
            </div>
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
              <input type="search" aria-label="Search datasets" placeholder="Search datasets, e.g. groundwater, CHIRPS, GeoPackage"
                value={query} maxLength={120} onChange={(event) => update({ query: event.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-10 text-sm text-navy outline-none placeholder:text-slate-500 focus:border-primary focus:ring-1 focus:ring-primary [&::-webkit-search-cancel-button]:hidden" />
              {query && <button type="button" aria-label="Clear search" onClick={() => update({ query: '' })}
                className="absolute inset-y-0 right-0 grid w-9 place-items-center text-slate-600 hover:text-navy"><X size={16} /></button>}
            </div>}
          </div>

          {kind === 'gis' ? (
            <section aria-label="GIS datasets" className="mt-2.5">
              <IndustryChips value={industry} onChange={(value) => update({ industry: value })} />
              <p className="mb-2 mt-0.5 text-[11px] font-medium text-slate-600" role="status">{shown.length} dataset{shown.length !== 1 ? 's' : ''}</p>
              {shown.length ? <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((dataset) => <div key={dataset.id} className={styles.card}><Card dataset={dataset} /></div>)}
              </div> : <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-700">
                <p>No datasets match this search and category.</p>
                <button type="button" onClick={() => update({ query: '', industry: 'all' })}
                  className="mt-2 font-semibold text-primary underline underline-offset-2">Clear filters</button>
              </div>}
            </section>
          ) : (
            <section aria-label="PDF reports" className="mt-4 flex max-w-3xl flex-wrap items-center gap-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <Image src="/images/reports/zambia-profile-1.png" alt="Sample Zambia country report"
                width={120} height={170} className="rounded border border-slate-200" />
              <div className="min-w-56 flex-1">
                <h2 className="font-display text-xl font-bold text-navy">Country data profiles</h2>
                <p className="mb-3 mt-1 text-sm text-slate-600">District maps and key figures in a PDF for each of Africa’s 54 countries.</p>
                <Link href="/datasets/country-profiles" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                  Browse country reports <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

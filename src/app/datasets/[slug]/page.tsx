import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import Footer from '@/components/Footer'
import ContinentalBundle from '@/components/ContinentalBundle'
import DatasetSectionFiles from '@/components/DatasetSectionFiles'
import DownloadGateProvider from '@/contexts/DownloadGateContext'
import { DATASET_FORMAT_LABELS, DATASET_FORMATS, datasetSection } from '@/lib/dataset-formats'
import { DATASETS } from '@/lib/supabase'
import { DATASET_SECTIONS, hasContinentalBundle, type DatasetSectionId } from '@/lib/dataset-sections'

type Props = { params: Promise<{ slug: string }> }

function sectionFor(slug: string) {
  return Object.hasOwn(DATASET_SECTIONS, slug) ? slug as DatasetSectionId : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = sectionFor((await params).slug)
  return section ? {
    title: DATASET_SECTIONS[section].name,
    description: DATASET_SECTIONS[section].description,
  } : {}
}

export default async function DatasetFilesPage({ params }: Props) {
  const section = sectionFor((await params).slug)
  if (!section) notFound()
  const dataset = DATASET_SECTIONS[section]
  const crs = DATASETS.find((entry) => datasetSection(entry.id) === section)?.epsg
  const crsLabel = crs?.replace('EPSG:4326', 'WGS 84 / EPSG:4326')
  return (
    <>
      <main className="min-h-screen bg-[#f5f6f7] pb-12 pt-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Link href={section === 'country-profiles' ? '/datasets?type=reports' : '/datasets'}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary">
            <ArrowLeft size={15} aria-hidden="true" /> All datasets
          </Link>
          <header className="mb-5 mt-4">
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-navy sm:text-4xl">{dataset.name}</h1>
            <p className="mt-2 text-sm text-slate-600">{dataset.description}</p>
            <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <dt className="font-semibold text-navy">Available formats</dt>
                <dd>{DATASET_FORMATS[section].map((format) => DATASET_FORMAT_LABELS[format]).join(' · ')}</dd>
              </div>
              {crsLabel && <div className="flex flex-wrap items-baseline gap-x-2">
                <dt className="font-semibold text-navy">Coordinate reference system</dt>
                <dd>{crsLabel}</dd>
              </div>}
            </dl>
          </header>
          <DownloadGateProvider key={section}>
            <div id="files" className="scroll-mt-24">
              {hasContinentalBundle(section) && <ContinentalBundle datasetSlug={section} />}
              <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
                <DatasetSectionFiles section={section} />
              </div>
            </div>
          </DownloadGateProvider>
        </div>
      </main>
      <Footer />
    </>
  )
}

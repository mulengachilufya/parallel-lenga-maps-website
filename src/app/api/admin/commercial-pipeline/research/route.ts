import { NextRequest, NextResponse } from 'next/server'
import { findDataset, listFilesForDataset } from '@/lib/api-datasets'
import { emailFromSite } from '@/lib/sales/find-emails'
import { readQgisRelease } from '@/lib/sales/qgis-distribution'
import { briefs, pluginPage } from '@/lib/sales/resilience-research'
import { jsonError } from '@/lib/sales/server'
import { can, currentAccess } from '@/lib/staff'

export async function GET(req: NextRequest) {
  const access = await currentAccess()
  const { searchParams } = req.nextUrl
  const check = searchParams.get('check')
  if (check === 'qgis') {
    if (!can(access, 'sales')) return jsonError('forbidden', 403)
    let release = null
    try {
      const page = await fetch(pluginPage, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
      if (page.ok) release = readQgisRelease(await page.text())
    } catch { /* The source can be unavailable independently of the pipeline. */ }
    return NextResponse.json({ release })
  }

  const brief = briefs.find(({ id }) => id === searchParams.get('id'))
  if (!brief || (check !== 'catalog' && check !== 'inbox')) return jsonError('unknown_check', 400)
  if (!can(access, brief.kind === 'deal' ? 'sales' : 'partners')) return jsonError('forbidden', 403)
  if (check === 'inbox') {
    const { email, pages } = await emailFromSite(new URL(brief.contactSite ?? brief.source).origin)
    return NextResponse.json({ email, pages })
  }

  const country = brief.catalogCountry ?? 'Zambia'
  const datasets = await Promise.all((brief.datasets ?? []).map(async (id) => {
    const spec = findDataset(id)
    if (!spec) return { id, name: id, count: null, source: null }
    try {
      const files = await listFilesForDataset(spec, country)
      return { id, name: spec.name, count: new Set(files.map((file) => file.r2_key).filter(Boolean)).size, source: spec.source }
    } catch {
      return { id, name: spec.name, count: null, source: spec.source }
    }
  }))
  return NextResponse.json({ country, datasets })
}

import { NextRequest, NextResponse } from 'next/server'
import { findDataset, listFilesForDataset } from '@/lib/api-datasets'
import { emailFromSite } from '@/lib/sales/find-emails'
import { qgisRepositoryRelease } from '@/lib/qgis-repository'
import { briefs } from '@/lib/sales/resilience-research'
import { jsonError } from '@/lib/sales/server'
import { can, currentAccess } from '@/lib/staff'

export async function GET(req: NextRequest) {
  const access = await currentAccess()
  const { searchParams } = req.nextUrl
  const check = searchParams.get('check')
  if (check === 'qgis') {
    if (!can(access, 'sales')) return jsonError('forbidden', 403)
    return NextResponse.json({ release: await qgisRepositoryRelease() })
  }

  const brief = briefs.find(({ id }) => id === searchParams.get('id'))
  if (!brief || (check !== 'catalog' && check !== 'inbox')) return jsonError('unknown_check', 400)
  if (!can(access, brief.kind === 'deal' ? 'sales' : 'partners')) return jsonError('forbidden', 403)
  if (check === 'inbox') {
    if (brief.opportunity) return NextResponse.json({ email: null, pages: 0 })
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

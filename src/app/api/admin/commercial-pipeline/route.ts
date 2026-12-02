import { NextRequest, NextResponse } from 'next/server'
import { growthMetrics, statuses, workspaceKinds } from '@/lib/sales/commercial-pipeline'
import { allRows, db, isUuid, jsonError } from '@/lib/sales/server'
import { can, currentAccess } from '@/lib/staff'

export const dynamic = 'force-dynamic'

const table = 'commercial_pipeline_entries'
const columns = 'id, kind, name, status, next_step, details, revision'

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function clean(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function amount(value: unknown, max: number) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max
    ? Math.round(value * 100) / 100
    : null
}

export async function GET(req: NextRequest) {
  const workspace = req.nextUrl.searchParams.get('workspace')
  if (workspace !== 'sales' && workspace !== 'partners') return jsonError('invalid_workspace', 400)
  if (!can(await currentAccess(), workspace)) return jsonError('forbidden', 403)

  const rows = allRows((from, to) => db.from(table).select(columns)
    .in('kind', workspaceKinds[workspace]).order('updated_at', { ascending: false })
    .order('id').range(from, to))
  const suppliers = workspace === 'sales'
    ? allRows((from, to) => db.from(table).select('id, name, status')
      .eq('kind', 'supply').order('name').order('id').range(from, to))
    : Promise.resolve({ data: [], error: null })
  const [entries, options] = await Promise.all([rows, suppliers])
  if (entries.error || options.error) return jsonError('load_failed', 500, 'Could not load the pipeline.')
  return NextResponse.json({ entries: entries.data ?? [], suppliers: options.data ?? [] })
}

export async function POST(req: NextRequest) {
  const access = await currentAccess()
  if (!can(access, 'sales', 'partners')) return jsonError('forbidden', 403)

  const body = record(await req.json().catch(() => null))
  const kind = body.kind
  if (kind !== 'growth' && kind !== 'deal' && kind !== 'supply' && kind !== 'adoption') {
    return jsonError('invalid_kind', 400)
  }
  if (!can(access, kind === 'growth' || kind === 'deal' ? 'sales' : 'partners')) {
    return jsonError('forbidden', 403)
  }

  const name = clean(body.name, 160)
  const status = statuses.find((value) => value === body.status)
  if (!name || !status) return jsonError('validation', 400, 'Enter a name and status.')
  const input = record(body.details)
  let details
  if (kind === 'growth') {
    const metrics = record(input.metrics)
    details = {
      channel: clean(input.channel, 160), source: clean(input.source, 160),
      period: clean(input.period, 160), evidence: clean(input.evidence, 4000),
      metrics: Object.fromEntries(growthMetrics.flatMap(([key]) => {
        const value = metrics[key]
        return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? [[key, value]] : []
      })),
    }
    if (!details.channel) return jsonError('validation', 400, 'Enter a distribution channel.')
  } else if (kind === 'deal') {
    const supplierId = input.supplierId
    if (supplierId) {
      if (!isUuid(supplierId)) return jsonError('validation', 400, 'Select a data supplier.')
      const supplier = await db.from(table).select('id').eq('id', supplierId).eq('kind', 'supply').maybeSingle()
      if (supplier.error) return jsonError('supplier_lookup_failed', 500)
      if (!supplier.data) return jsonError('validation', 400, 'Select an existing data supplier.')
    }
    const delivery = input.delivery === 'catalog' || input.delivery === 'infrastructure' ? input.delivery : 'licensed'
    details = {
      delivery,
      supplierId: isUuid(supplierId) ? supplierId : '',
      specification: clean(input.specification, 2000), license: clean(input.license, 2000),
      quote: clean(input.quote, 2000),
      supplierCost: amount(input.supplierCost, 1e8), deliveryCost: amount(input.deliveryCost, 1e8),
      buyerPrice: amount(input.buyerPrice, 1e8), targetMargin: amount(input.targetMargin, 99.99),
      sampleApproved: input.sampleApproved === true, distributionApproved: input.distributionApproved === true,
      pledges: (Array.isArray(input.pledges) ? input.pledges.slice(0, 50) : [])
        .map((value) => {
          const pledge = record(value)
          return { buyer: clean(pledge.buyer, 160), confirmedTerms: clean(pledge.confirmedTerms, 9000) }
        }).filter((pledge) => pledge.buyer),
    }
  } else {
    details = { contact: clean(input.contact, 300), agreement: clean(input.agreement, 4000) }
  }

  const fields = { kind, name, status, details, next_step: clean(body.next_step, 1000), updated_at: new Date().toISOString() }
  const { id, revision } = body
  if (!isUuid(id) || typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 0 || revision >= 2147483647) {
    return jsonError('invalid_revision', 400)
  }
  const save = revision > 0
    ? db.from(table).update({ ...fields, revision: revision + 1 }).eq('id', id).eq('kind', kind).eq('revision', revision)
    : db.from(table).upsert({ ...fields, id }, { onConflict: 'id', ignoreDuplicates: true })
  const { data, error } = await save.select(columns).maybeSingle()
  if (error) return jsonError('save_failed', 500, 'Could not save the entry.')
  if (!data) return jsonError('conflict', 409, 'This entry already exists or has changed. Reload the page before editing it again.')
  return NextResponse.json({ entry: data })
}

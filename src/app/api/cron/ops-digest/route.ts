/**
 * GET /api/cron/ops-digest — daily sales account maintenance
 * (Vercel Cron, 06:00 UTC = 08:00 Lusaka). The route keeps its existing
 * schedule and runs silently.
 * Requires CRON_SECRET like the other job.
 */
import { NextRequest, NextResponse } from 'next/server'
import { logEvent, recordCron } from '@/lib/ops/log'
import { runSalesJob } from '@/lib/sales/digest'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    await logEvent('error', 'jobs', 'cron_unauthorised', 'The sales maintenance job was called without the right CRON_SECRET, so it did not run.', {})
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }
  try {
    const sales = await runSalesJob()
    await recordCron('sales-digest', true, sales)
    return NextResponse.json({ ok: true, sales })
  } catch (error) {
    await recordCron('sales-digest', false, { error: error instanceof Error ? error.message : String(error) })
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}

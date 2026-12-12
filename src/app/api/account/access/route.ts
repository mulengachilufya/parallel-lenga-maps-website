/**
 * GET /api/account/access — what the signed-in account can download:
 * { state, paid, datasets, personal: { picks, left }, team }.
 * The download gate, the dashboard and the pickers all read this, so the
 * browser never works out entitlements by itself.
 */
import { NextResponse } from 'next/server'
import { callerAccess } from '@/lib/dataset-access'
import { createServerSupabase } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createServerSupabase()
  const { data: { user }, error } = await supabase.auth.getUser()
  const headers = { 'Cache-Control': 'no-store' }
  if (error && (error.name === 'AuthRetryableFetchError' || error.status === 429 || (error.status ?? 0) >= 500)) {
    return NextResponse.json({ error: 'access_temporarily_unavailable' }, { status: 503, headers })
  }
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers })
  return NextResponse.json(await callerAccess(user.id), { headers })
}

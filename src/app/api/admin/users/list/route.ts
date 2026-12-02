/**
 * GET /api/admin/users/list?status=active|free|pending|all
 *
 * Admin-only. Returns the full user roster joined with profile data
 * (plan, plan_status) plus the email from auth.users - the piece the
 * Supabase Auth dashboard alone won't show side-by-side with their plan.
 *
 * Reports current access and its source, including paid team seats.
 *
 * Auth: cookie session + ADMIN_EMAILS allow-list.
 */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerSupabase } from '@/lib/supabase-server'
import { effectivePlan } from '@/lib/entitlements'
import { isExpired } from '@/lib/pricing'
import { accessFor, can } from '@/lib/staff'

export const dynamic = 'force-dynamic'

const service = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } },
)

export async function GET(req: NextRequest) {
  const auth = await createServerSupabase()
  const { data: { user } } = await auth.auth.getUser()
  if (!user || !can(await accessFor(user.email), 'users')) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }

  const statusFilter = new URL(req.url).searchParams.get('status') || 'all'
  const search       = (new URL(req.url).searchParams.get('q') || '').trim().toLowerCase()

  // Pull every profile row. The dataset is small (a few hundred users at
  // most for the foreseeable future) so pagination isn't worth the
  // complexity yet - re-run when the table tops 5k.
  const { data: profiles, error: profErr } = await service
    .from('profiles')
    .select('id, full_name, first_name, last_name, country, sector, plan, plan_status, plan_expires_at, standalone_team_access, created_at')
    .order('created_at', { ascending: false })
    .limit(2000)
  if (profErr) {
    console.error('[admin/users/list] profile fetch failed:', profErr)
    return NextResponse.json({ error: 'profile fetch failed' }, { status: 500 })
  }

  // The auth.users table holds emails - service role unlocks the
  // `auth.admin.listUsers` endpoint which the anon client can't see.
  // We pull all and intersect with the profiles list. 1 page = 1000 users;
  // good enough until we cross 1k users (then move to paged + match).
  const { data: authList, error: authErr } = await service.auth.admin.listUsers({ perPage: 1000 })
  if (authErr) {
    console.error('[admin/users/list] auth listUsers failed:', authErr)
    return NextResponse.json({ error: 'auth listUsers failed' }, { status: 500 })
  }
  const emailById = new Map<string, string>(
    (authList?.users ?? []).map((u) => [u.id, u.email ?? '']),
  )

  const [memberships, pending] = await Promise.all([
    service.from('organization_members').select('user_id, organizations!inner(plan, status, access_expires_at)')
      .eq('organizations.plan', 'paid').eq('organizations.status', 'active'),
    service.from('manual_payments').select('user_id').eq('status', 'pending'),
  ])
  if (memberships.error || pending.error) {
    console.error('[admin/users/list] access lookup failed', memberships.error, pending.error)
    return NextResponse.json({ error: 'access lookup failed' }, { status: 500 })
  }

  const teamAccess = new Map<string, string | null>()
  for (const membership of memberships.data ?? []) {
    const org = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations
    if (!org || org.plan !== 'paid' || org.status !== 'active' || isExpired(org.access_expires_at)) continue
    const existing = teamAccess.get(membership.user_id)
    const expiry = org.access_expires_at as string | null
    if (existing === undefined || (existing !== null && (expiry === null || Date.parse(expiry) > Date.parse(existing)))) {
      teamAccess.set(membership.user_id, expiry)
    }
  }
  const pendingUsers = new Set((pending.data ?? []).map((payment) => payment.user_id))
  const rows = (profiles ?? []).map((p) => {
    const teamSeat = teamAccess.has(p.id)
    const plan = effectivePlan(p, teamSeat)
    const personalPlan = effectivePlan(p, false)
    const teamExpiry = teamAccess.get(p.id)
    const personalExpiry = personalPlan === 'free' ? undefined : p.plan_expires_at
    const expiry = teamExpiry === null || personalExpiry === null ? null
      : teamExpiry && personalExpiry ? (Date.parse(teamExpiry) > Date.parse(personalExpiry) ? teamExpiry : personalExpiry)
      : teamExpiry ?? personalExpiry ?? null
    const accessSource = teamSeat ? (personalPlan === 'individual' ? 'Individual + team' : 'Team seat')
      : plan === 'team' ? 'Legacy team access'
      : plan === 'individual' ? (p.plan_expires_at ? 'Individual pass' : 'Legacy individual access')
      : null
    const effective_status = plan !== 'free' ? 'active' : pendingUsers.has(p.id) ? 'pending' : 'free'

    return {
      id: p.id,
      email: emailById.get(p.id) ?? '',
      full_name: p.full_name,
      first_name: p.first_name,
      last_name: p.last_name,
      country: p.country,
      sector: p.sector,
      plan,
      effective_status,
      access_source: accessSource,
      access_expires_at: accessSource ? expiry : null,
      created_at: p.created_at,
    }
  })

  // Status filter
  let filtered = rows
  if (statusFilter !== 'all') {
    filtered = filtered.filter((r) => r.effective_status === statusFilter)
  }
  // Search filter (email / name / country / plan)
  if (search) {
    filtered = filtered.filter((r) =>
      (r.email || '').toLowerCase().includes(search) ||
      (r.full_name || '').toLowerCase().includes(search) ||
      (r.first_name || '').toLowerCase().includes(search) ||
      (r.last_name || '').toLowerCase().includes(search) ||
      (r.country || '').toLowerCase().includes(search) ||
      r.plan.includes(search) || (r.access_source || '').toLowerCase().includes(search)
    )
  }

  // Summary counts (across all rows, not the filtered slice)
  const summary = rows.reduce(
    (acc, r) => {
      acc.total += 1
      acc[r.effective_status] = (acc[r.effective_status] ?? 0) + 1
      return acc
    },
    { total: 0, active: 0, pending: 0, free: 0 } as Record<string, number>,
  )

  return NextResponse.json({
    users:   filtered,
    summary,
    fetched: filtered.length,
  })
}

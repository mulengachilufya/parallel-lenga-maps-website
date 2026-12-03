/**
 * POST /api/payments/bank-details
 *
 * Fired when a signed-in user chooses the card / bank-transfer option. It:
 *   1. Emails the customer our bank-transfer details on the dedicated Resend
 *      `manual_payment` channel (see src/lib/email.ts bankTransferDetailsEmail).
 *   2. Emails the founder (PAYMENT_NOTIFY_EMAIL) what to expect in the bank
 *      account: amount, reference, who from, and whether step 1 delivered.
 *   3. Returns those details so the panel shows them inline too (not secret),
 *      which keeps things working even if the email is slow / filtered.
 *
 * Best-effort email: returns 200 with `emailed:false` if the send fails.
 */
import { NextRequest, NextResponse } from 'next/server'
import { logEvent } from '@/lib/ops/log'
import { createClient } from '@supabase/supabase-js'
import { createServerSupabase } from '@/lib/supabase-server'
import { manualCheckoutUnavailable } from '@/lib/payments/manual-checkout'
import { DEFAULT_PASS, SELF_SERVE_PLAN_ORDER, isPassProduct, type TierSlug } from '@/lib/pricing'
import { BANK_DETAILS, bankReferenceFor } from '@/lib/bank-details'
import { sendEmail, bankTransferDetailsEmail, bankTransferExpectedAdminEmail } from '@/lib/email'

export const dynamic = 'force-dynamic'

// Best-effort in-memory throttle so a double-click / quick re-open doesn't fire
// two emails from the same warm instance. Not a security control.
const lastSent = new Map<string, number>()
const THROTTLE_MS = 15_000

export async function POST(req: NextRequest) {
  const unavailable = manualCheckoutUnavailable()
  if (unavailable) return unavailable

  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) {
    return NextResponse.json({ error: 'You must be signed in.' }, { status: 401 })
  }

  let body: { plan?: string; product?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const plan = body.plan as TierSlug
  // Only passes are for sale now. Anything else (a stale tab still showing
  // the old licence) falls back to the 1-month pass.
  const product = isPassProduct(body.product) ? body.product : DEFAULT_PASS
  if (!SELF_SERVE_PLAN_ORDER.includes(plan)) {
    return NextResponse.json({ error: 'Invalid plan.' }, { status: 400 })
  }

  // First name for the greeting: prefer the profile, fall back to metadata.
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  )
  const { data: profile } = await admin
    .from('profiles')
    .select('first_name, full_name')
    .eq('id', user.id)
    .maybeSingle()

  const firstName =
    profile?.first_name ||
    (typeof user.user_metadata?.first_name === 'string' ? user.user_metadata.first_name : '') ||
    (profile?.full_name || '').split(/\s+/)[0] ||
    ''

  const appUrl    = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.lengamaps.com').replace(/\/$/, '')
  const reference = bankReferenceFor(user.id)

  // Throttle per user
  const now  = Date.now()
  const last = lastSent.get(user.id) ?? 0
  let emailed = false

  if (now - last < THROTTLE_MS) {
    emailed = true // treat as already-sent; don't hammer Resend
  } else {
    emailed = await sendEmail(
      bankTransferDetailsEmail({ to: user.email, firstName, plan, product, reference, appUrl }),
      'manual_payment',
    )
    if (emailed) lastSent.set(user.id, now)

    // Founder alert goes out whether or not the customer copy delivered —
    // a failed customer email is exactly when the founder most needs to know.
    const adminEmailed = await sendEmail(
      bankTransferExpectedAdminEmail({
        plan,
        product,
        reference,
        userEmail:       user.email,
        userName:        profile?.full_name || firstName,
        customerEmailed: emailed,
        requestedAt:     new Date(now).toISOString(),
      }),
      'payments',
    )
    if (!adminEmailed) console.error('[bank-details] founder alert failed', { user: user.id, reference })
    if (!emailed) void logEvent('critical', 'payments', 'bank_details_failed', `A customer asked for bank details (reference ${reference}) but the email to them failed.`, { reference, plan }, `payments:bank_details_failed:${reference}`)
  }

  return NextResponse.json({
    ok:          true,
    emailed,
    email:       user.email,
    reference,
    bankDetails: BANK_DETAILS,
  })
}

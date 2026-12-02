import { NextResponse } from 'next/server'
import { isAdminEmail } from '@/lib/admin'
import { PAYMENT_NOTIFY_EMAIL, sendEmail } from '@/lib/email'
import { createServerSupabase } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

export async function POST() {
  const auth = await createServerSupabase()
  const { data: { user } } = await auth.auth.getUser()
  if (!user || !isAdminEmail(user.email)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }

  const text = 'This is a test of the Lenga Maps payment notification inbox. No payment was made.'
  const ok = await sendEmail({
    to: PAYMENT_NOTIFY_EMAIL,
    subject: 'Lenga Maps | Payment notification test',
    text,
    html: `<p>${text}</p>`,
  }, 'payments')
  return ok
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ ok: false, error: 'Resend did not accept the test email. Check the payment email configuration and Ops logs.' }, { status: 502 })
}

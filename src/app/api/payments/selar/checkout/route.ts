import { after, NextRequest, NextResponse } from 'next/server'
import { isPassProduct, PASS_ORDER } from '@/lib/pricing'
import { selarCheckoutUrl } from '@/lib/selar'
import { createClient } from '@supabase/supabase-js'
import { escapeHtml, PAYMENT_NOTIFY_EMAIL, sendEmail } from '@/lib/email'
import { checkIpRateLimit } from '@/lib/rate-limit'
import { createServerSupabase } from '@/lib/supabase-server'

export function GET() {
  return NextResponse.json(
    { products: PASS_ORDER.filter((product) => selarCheckoutUrl(product)) },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 })

  const body = await request.json().catch(() => null)
  if (!isPassProduct(body?.product)) {
    return NextResponse.json({ error: 'Choose a valid pass.' }, { status: 400 })
  }

  const url = selarCheckoutUrl(body.product)
  if (!url) return NextResponse.json({ error: 'Selar checkout is unavailable for this pass.' }, { status: 503 })

  const email = user.email
  url.searchParams.set('email', email)
  after(async () => {
    const service = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
    })
    const signal = await checkIpRateLimit(service, 'selar-checkout-alert', user.id, 1, 3600)
    if (signal.count !== 1) return
    await sendEmail({
      to: PAYMENT_NOTIFY_EMAIL,
      subject: 'Lenga Maps | Selar checkout opened',
      text: `${email} opened Selar checkout for the 30-day pass. Check Selar Sales for completed purchases.`,
      html: `<p>${escapeHtml(email)} opened Selar checkout for the 30-day pass.</p><p>Check Selar Sales for completed purchases.</p>`,
    }, 'payments')
  })
  return NextResponse.json({ url: url.toString() }, { headers: { 'Cache-Control': 'no-store' } })
}

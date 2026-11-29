import { NextRequest, NextResponse } from 'next/server'
import { isPassProduct, PASS_ORDER } from '@/lib/pricing'
import { selarCheckoutUrl } from '@/lib/selar'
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

  url.searchParams.set('email', user.email)
  return NextResponse.json({ url: url.toString() }, { headers: { 'Cache-Control': 'no-store' } })
}

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { DEFAULT_PASS, PASS_MONTH_PRICE } from '@/lib/pricing'
import { track } from '@/lib/analytics'

export default function PaymentPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('plan') === 'team') {
      router.replace('/projects')
      return
    }
    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session?.user.email) {
        router.replace('/login?next=%2Fdashboard%2Fpayment')
        return
      }
      setEmail(session.user.email)
      track('payment_page_visited', { plan: 'individual' })
    })
  }, [router])

  async function openCheckout() {
    setOpening(true)
    setError('')
    try {
      const response = await fetch('/api/payments/selar/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: DEFAULT_PASS }),
      })
      if (!response.ok) throw new Error('Checkout unavailable')
      const { url } = await response.json()
      window.location.assign(url)
    } catch {
      setError('Could not open Selar checkout. Please try again.')
      setOpening(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white px-4 pb-16 pt-28">
      <div className="mx-auto max-w-md">
        <Link href="/dashboard" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
        <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm sm:p-9">
          <h1 className="text-xl font-bold text-navy">One-month pass</h1>
          <p className="mt-2 text-3xl font-bold text-navy">US${PASS_MONTH_PRICE}</p>
          <p className="mt-3 text-sm text-gray-600">One payment gives you a month of access to every dataset.</p>
          {email && (
            <p className="mt-4 text-sm text-gray-600">
              Pay using <strong>{email}</strong>. Your access is usually updated within a few minutes of payment confirmation.
            </p>
          )}
          {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
          <button type="button" onClick={openCheckout} disabled={!email || opening}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#F5B800] px-4 py-3 text-sm font-bold text-[#0D2B45] disabled:opacity-60">
            {(!email || opening) && <Loader2 size={16} className="animate-spin" />}
            {opening ? 'Opening Selar…' : 'Continue to Selar'}
          </button>
        </div>
      </div>
    </main>
  )
}

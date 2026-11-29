'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowUpRight, Loader2, LockKeyhole } from 'lucide-react'
import { MastercardLogoIcon } from 'react-svg-credit-card-payment-icons'
import { DEFAULT_PASS, PASS_MONTH_PRICE } from '@/lib/pricing'

const methods = ['Mastercard', 'Google Pay'] as const
type PaymentMethod = (typeof methods)[number]

export default function OneMonthCheckout() {
  const router = useRouter()
  const [opening, setOpening] = useState<PaymentMethod | null>(null)
  const [error, setError] = useState('')

  async function openCheckout(method: PaymentMethod) {
    setOpening(method)
    setError('')

    try {
      const response = await fetch('/api/payments/selar/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: DEFAULT_PASS }),
      })

      if (response.status === 401) {
        router.push('/login?next=%2Fdashboard%2Fpayment')
        return
      }
      if (!response.ok) throw new Error('Checkout unavailable')

      const { url } = await response.json()
      window.location.assign(url)
    } catch {
      setError('Could not open Selar checkout. Please try again.')
      setOpening(null)
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7f9] px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
      <section aria-labelledby="pass-title" className="mx-auto max-w-[440px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <header className="bg-[#0D2B45] px-5 pb-7 pt-8 text-center text-white sm:px-8">
          <h1 id="pass-title" className="text-lg font-semibold text-white">One-month pass</h1>
          <p className="mt-2 font-display text-5xl font-bold tracking-tight text-[#FFD15B]">US${PASS_MONTH_PRICE}</p>
          <p className="mt-2 text-sm text-slate-200">One-time payment · one month of access</p>
        </header>

        <div className="px-4 pb-6 pt-5 text-center sm:px-7">
          <p className="text-sm font-semibold text-[#0D2B45]">Access every Lenga Maps dataset</p>
          <p className="mt-1 text-sm text-slate-600">Pay online instantly through Selar.</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
            {methods.map((method) => (
              <button key={method} type="button" disabled={opening !== null} onClick={() => void openCheckout(method)}
                className="flex min-h-28 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl border border-slate-200 bg-white px-1.5 py-3 text-[#0D2B45] transition hover:border-[#0D2B45] hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D2B45] disabled:opacity-60"
                aria-label={`Pay with ${method} on Selar`} aria-busy={opening === method}>
                <span className="flex h-12 items-center justify-center" aria-hidden="true">
                  {opening === method ? <Loader2 size={24} className="animate-spin" />
                    : method === 'Mastercard' ? <MastercardLogoIcon width={78} height={47} />
                    : <Image src="/payment-logos/google-pay.svg" alt="" width={88} height={37} unoptimized />}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold sm:text-sm">
                  {opening === method ? 'Opening…' : method}
                  {opening !== method && <ArrowUpRight size={13} aria-hidden="true" />}
                </span>
              </button>
            ))}
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-600">
            <LockKeyhole size={13} aria-hidden="true" /> Choose from available methods on Selar.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Access is usually updated within a few minutes of payment confirmation.
          </p>
        </div>
      </section>
    </main>
  )
}

'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowUpRight, Check, Loader2, LockKeyhole } from 'lucide-react'
import { MastercardLogoIcon } from 'react-svg-credit-card-payment-icons'
import BankTransferPanel from '@/components/BankTransferPanel'
import { supabase } from '@/lib/supabase'
import { DEFAULT_PASS, FREE_TEAM_SEATS, PASS_MONTH_PRICE, PLAN_CARD_UI } from '@/lib/pricing'

const benefits = [
  ...PLAN_CARD_UI.individual.datasets,
  `Shared project workspace for up to ${FREE_TEAM_SEATS} people`,
]
const methods = ['Mastercard', 'Google Pay'] as const
type PaymentMethod = (typeof methods)[number]

export default function OneMonthCheckout() {
  const router = useRouter()
  const [opening, setOpening] = useState<PaymentMethod | null>(null)
  const [error, setError] = useState('')
  const [bankBuyer, setBankBuyer] = useState<{ email: string; name: string } | null>(null)

  async function openBankTransfer() {
    setError('')
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (!user?.email && (!authError || authError.name === 'AuthSessionMissingError')) {
      router.push('/login?next=%2Fdashboard%2Fpayment')
      return
    }
    if (!user?.email) { setError('Could not load bank transfer. Please try again.'); return }
    const name = typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : ''
    setBankBuyer({ email: user.email, name })
  }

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
    <section aria-labelledby="pass-title" className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <header className="bg-[#0D2B45] px-5 pb-7 pt-8 text-center text-white sm:px-8">
        <h2 id="pass-title" className="text-lg font-semibold text-white">One-month pass</h2>
        <p className="mt-2 font-display text-5xl font-bold tracking-tight text-[#FFD15B]">US${PASS_MONTH_PRICE}</p>
        <p className="mt-2 text-sm text-slate-200">One-time payment · 30 days of access</p>
      </header>

      <div className="px-4 pb-6 pt-5 text-center sm:px-7">
        <ul className="space-y-2 text-left text-sm text-slate-700">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex gap-2.5">
              <Check size={16} className="mt-0.5 shrink-0 text-[#1E5F8E]" aria-hidden="true" />
              {benefit}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm font-semibold text-[#0D2B45]">Pay online instantly through Selar.</p>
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
          Use your Lenga Maps account email in Selar. We activate your pass after verifying the sale.
        </p>
        <div className="mt-4 border-t border-slate-100 pt-3">
          {bankBuyer ? (
            <>
              <p className="mb-3 text-xs text-slate-600">If Selar already charged you, keep the receipt and wait for activation before paying again.</p>
              <BankTransferPanel plan="individual" product={DEFAULT_PASS} amountLabel={`$${PASS_MONTH_PRICE} USD`}
                userEmail={bankBuyer.email} userName={bankBuyer.name} />
            </>
          ) : (
            <button type="button" className="text-sm font-semibold text-[#1E5F8E] underline" onClick={() => void openBankTransfer()}>
              Having trouble with Selar? Pay by bank transfer
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

import Link from 'next/link'
import { Check } from 'lucide-react'
import OneMonthCheckout from '@/components/OneMonthCheckout'
import { FREE_OFFERS, FREE_TEAM_SEATS } from '@/lib/pricing'

export default function PricingPage() {
  const free = FREE_OFFERS.individual

  return (
    <main className="min-h-screen bg-[#f5f7f9] px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
      <h1 className="mb-6 text-center font-display text-3xl font-bold text-[#0D2B45]">Pricing</h1>
      <div className="mx-auto grid max-w-[440px] gap-4 md:max-w-[800px] md:grid-cols-2 md:gap-5">
        <OneMonthCheckout />
        <section aria-labelledby="free-title" className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <header className="bg-slate-100 px-5 pb-7 pt-8 text-center text-[#0D2B45] sm:px-8">
            <h2 id="free-title" className="text-lg font-semibold">Free</h2>
            <p className="mt-2 font-display text-5xl font-bold tracking-tight">{free.priceLabel}</p>
            <p className="mt-2 text-sm text-slate-600">No payment required · no time limit</p>
          </header>
          <div className="flex flex-1 flex-col px-4 pb-6 pt-5 sm:px-7">
            <ul className="space-y-2 text-sm text-slate-700">
              {[...free.items.slice(0, 2), 'Keep your three selections with no expiry', `Shared project workspace for up to ${FREE_TEAM_SEATS} people`].map((benefit) => (
                <li key={benefit} className="flex gap-2.5">
                  <Check size={16} className="mt-0.5 shrink-0 text-[#1E5F8E]" aria-hidden="true" />
                  {benefit}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-6">
              <Link href={free.href} className="flex min-h-12 items-center justify-center rounded-xl border border-[#0D2B45] px-4 py-3 text-sm font-semibold text-[#0D2B45] hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D2B45]">
                {free.cta}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

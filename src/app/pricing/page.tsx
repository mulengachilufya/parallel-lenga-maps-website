'use client'

import Link from "next/link"
import { FREE_OFFERS, LICENCE_TERMS, PASS_MONTH_PRICE, PLAN_CARD_UI, planCtaHref, type FreeOffer } from "@/lib/pricing"

function FreeCard({ offer }: { offer: FreeOffer }) {
  return (
    <Link href={offer.href} className="plan-card" style={{ background: '#ffffff', border: '1px solid #d9d6cc' }}>
      <div className="plan-text" style={{ fontSize: '13px', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
        {offer.name}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '3px', marginBottom: '1.25rem' }}>
        <span className="price-num plan-text" style={{ fontSize: '34px', lineHeight: 1.05, fontWeight: 400 }}>{offer.priceLabel}</span>
      </div>
      <p className="plan-muted" style={{ fontSize: '13px', margin: '0 0 1.25rem', lineHeight: 1.5 }}>{offer.tagline}</p>
      <div style={{ height: '0.5px', background: '#1a1a1a', opacity: 0.15, margin: '0 0 1rem' }} />
      <div className="plan-muted" style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
        {offer.count}
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, flex: 1 }}>
        {offer.items.map(d => (
          <li key={d} className="plan-text" style={{ fontSize: '12.5px', padding: '3px 0', display: 'flex', alignItems: 'flex-start', gap: '7px', lineHeight: 1.4 }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#1E5F8E', flexShrink: 0, marginTop: '5px', display: 'inline-block' }} />
            {d}
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 'auto', paddingTop: '1.25rem' }}>
        <div style={{ width: '100%', padding: '10px 0', borderRadius: '10px', fontSize: '13px', fontWeight: 500, background: '#0D2B45', color: '#fff', textAlign: 'center' }}>
          {offer.cta}
        </div>
      </div>
    </Link>
  )
}

export default function PricingPage() {
  const ui = PLAN_CARD_UI.individual

  return (
    <>
      <style>{`
        .plan-card {
          text-decoration: none;
          display: flex;
          flex-direction: column;
          min-height: 400px;
          border-radius: 16px;
          padding: 1.5rem 1.25rem 1.75rem;
          transition: transform 0.18s ease, filter 0.18s ease, box-shadow 0.18s ease;
          cursor: pointer;
        }
        .plan-card:hover {
          transform: translateY(-6px) scale(1.01);
          filter: brightness(1.03);
          box-shadow: 0 12px 32px rgba(0,0,0,0.12);
        }
        .plan-card:active {
          transform: scale(0.97);
          filter: brightness(0.97);
        }
        .plan-text { color: #1a1a1a !important; }
        .plan-muted { color: #444 !important; }
        .ind-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; max-width: 640px; margin: 0 auto; }
        .group-note { max-width: 640px; margin: 18px auto 0; font-size: 12.5px; line-height: 1.55; color: #b8c2cc; text-align: center; }
        @media (max-width: 600px) {
          .ind-grid { grid-template-columns: 1fr; max-width: 340px; }
          .plan-card { min-height: 0; }
        }
      `}</style>

      <div style={{ padding: '6.5rem 1rem 3rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 400, margin: '0 0 0.5rem', lineHeight: 1.1, color: '#ffffff' }}>
            Simple, honest pricing
          </h1>
          <p style={{ fontSize: '15px', color: '#b8c2cc', margin: 0 }}>
            Choose 3 datasets for free, or get every dataset for one month with a single payment.
          </p>
        </div>

        <div className="ind-grid">
          <FreeCard offer={FREE_OFFERS.individual} />
          <Link
            href={planCtaHref('individual')}
            className="plan-card"
            style={{ background: ui.bg, border: `1px solid ${ui.border}` }}
          >
            <div className="plan-text" style={{ fontSize: '13px', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: ui.nameColor, marginBottom: '0.5rem' }}>
              One-month pass
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '3px', marginBottom: '1.25rem' }}>
              <span className="price-num" style={{ fontSize: '30px', lineHeight: 1.05, color: ui.priceColor, fontWeight: 400 }}>US${PASS_MONTH_PRICE}</span>
            </div>
            <p className="plan-muted" style={{ fontSize: '13px', margin: '0 0 1.25rem', lineHeight: 1.5 }}>{ui.tagline}</p>
            <div style={{ height: '0.5px', background: ui.dividerColor, opacity: 0.2, margin: '0 0 1rem' }} />
            <div className="plan-muted" style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
              {ui.count}
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, flex: 1 }}>
              {ui.datasets.map(d => (
                <li key={d} className="plan-text" style={{ fontSize: '12.5px', padding: '3px 0', display: 'flex', alignItems: 'flex-start', gap: '7px', lineHeight: 1.4 }}>
                  <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: ui.dotColor, flexShrink: 0, marginTop: '5px', display: 'inline-block' }} />
                  {d}
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 'auto', paddingTop: '1.25rem' }}>
              <div style={{ width: '100%', padding: '10px 0', borderRadius: '10px', fontSize: '13px', fontWeight: 500, background: ui.btnBg, color: '#fff', textAlign: 'center' }}>
                Get the one-month pass
              </div>
            </div>
          </Link>
        </div>

        <p className="group-note">When your pass ends, your account returns to the free plan. {LICENCE_TERMS}</p>
      </div>
    </>
  )
}

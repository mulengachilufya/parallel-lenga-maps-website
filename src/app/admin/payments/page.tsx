'use client'

import { useEffect, useState, useCallback, type FormEvent } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  Loader2, CheckCircle2, XCircle, Clock, ShieldCheck, AlertCircle,
  Phone, User, Mail, Calendar, Hash, ArrowLeft, RefreshCw, Send,
  Globe2, Briefcase, Trash2,
} from 'lucide-react'
import { useAdminAccess } from '@/components/admin/AdminAccess'
import { supabase } from '@/lib/supabase'
import { sectorLabel } from '@/lib/sectors'

type PaymentStatus = 'pending' | 'verified' | 'rejected'

interface Payment {
  id: number
  reference: string
  user_id: string
  user_email: string
  user_name: string | null
  region: string | null
  country_name: string | null
  plan: string
  account_type: string
  amount_zmw: number | null
  amount_usd: number | null
  currency: string
  payment_method: string
  sender_phone: string | null
  sender_name: string | null
  txn_reference: string | null
  status: PaymentStatus
  admin_note: string | null
  submitted_at: string
  verified_at: string | null
  screenshot_url: string
  // Identity captured at signup (joined from profiles) — so a transfer can be
  // matched to a fully-identified person.
  profile_first_name: string | null
  profile_last_name: string | null
  profile_country: string | null
  profile_sector: string | null
  profile_full_name: string | null
}

const TABS: { id: PaymentStatus | 'all'; label: string }[] = [
  { id: 'pending',  label: 'Pending'  },
  { id: 'verified', label: 'Verified' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'all',      label: 'All'      },
]

export default function AdminPaymentsPage() {
  const [authState, setAuthState] = useState<'loading' | 'anon' | 'forbidden' | 'ok'>('loading')
  const [tab, setTab] = useState<PaymentStatus | 'all'>('pending')
  const [payments, setPayments] = useState<Payment[]>([])
  const [listLoading, setListLoading] = useState(false)
  const [actioning, setActioning] = useState<string | null>(null) // reference being acted on
  const [rejectingRef, setRejectingRef] = useState<string | null>(null)
  const [rejectNote, setRejectNote] = useState('')
  // Staff with "Payments (view)" see everything but can't approve; deleting
  // (test orders) is for the owners.
  const access = useAdminAccess()
  const canApprove = access.areas.includes('payments_approve')
  const [flash, setFlash] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null)
  const [testing, setTesting] = useState(false)
  const [recordingSelar, setRecordingSelar] = useState(false)

  async function recordSelar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    setRecordingSelar(true)
    setFlash(null)
    try {
      const res = await fetch('/api/admin/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', selar: {
          email: fields.get('email'), receipt: fields.get('receipt'), confirmed: fields.get('confirmed') === 'on',
        } }),
      })
      const data = await res.json()
      if (!res.ok) { setFlash({ kind: 'err', msg: data.error || 'Could not record the sale.' }); return }
      form.reset()
      setFlash({ kind: 'ok', msg: data.already ? 'This Selar sale was already recorded.' : 'Selar sale verified. Customer access was updated.' })
      if (tab === 'verified') await load('verified')
      else setTab('verified')
    } catch {
      setFlash({ kind: 'err', msg: 'Could not reach the payment server. Retry with the same Selar reference.' })
    } finally {
      setRecordingSelar(false)
    }
  }

  const sendTestEmail = async () => {
    setTesting(true)
    setFlash(null)
    try {
      const res = await fetch('/api/admin/test-notification', { method: 'POST' })
      const result = await res.json()
      setFlash(res.ok && result.ok
        ? { kind: 'ok', msg: 'Resend accepted the test. Check the payment inbox.' }
        : { kind: 'err', msg: result.error || 'The payment test email failed.' })
    } catch {
      setFlash({ kind: 'err', msg: 'Could not reach the notification endpoint.' })
    } finally {
      setTesting(false)
    }
  }

  const load = useCallback(async (which: PaymentStatus | 'all') => {
    setListLoading(true)
    try {
      const res = await fetch(`/api/admin/payments/list?status=${which}`)
      if (res.status === 403) {
        setAuthState('forbidden')
        return
      }
      const data = await res.json()
      setPayments(data.payments || [])
      setAuthState('ok')
    } catch {
      setFlash({ kind: 'err', msg: 'Could not load payments.' })
    } finally {
      setListLoading(false)
    }
  }, [])

  useEffect(() => {
    const boot = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { setAuthState('anon'); return }
      await load(tab)
    }
    boot()
  }, [load, tab])

  // Poll the list every 30 seconds while open so new submissions appear
  // automatically — admin doesn't have to refresh by hand. Skipped while a
  // verify/reject is mid-flight so we don't yank the row out from under the
  // operator's mouse click.
  useEffect(() => {
    if (authState !== 'ok') return
    const interval = setInterval(() => {
      if (!actioning && !rejectingRef && !recordingSelar) load(tab)
    }, 30_000)
    return () => clearInterval(interval)
  }, [authState, tab, actioning, rejectingRef, recordingSelar, load])

  const act = async (reference: string, action: 'verify' | 'reject', note?: string) => {
    setActioning(reference)
    setFlash(null)
    try {
      const res = await fetch('/api/admin/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference, action, note }),
      })
      const data = await res.json()
      if (!res.ok) {
        setFlash({ kind: 'err', msg: data.error || 'Action failed.' })
      } else {
        setFlash({
          kind: 'ok',
          msg: action === 'verify'
            ? `Verified. Customer access is active and their email is queued.`
            : `Rejected. The customer notification is queued.`,
        })
        setRejectingRef(null)
        setRejectNote('')
        await load(tab)
      }
    } catch {
      setFlash({ kind: 'err', msg: 'Network error.' })
    } finally {
      setActioning(null)
    }
  }

  const remove = async (p: Payment) => {
    if (!confirm(`Delete payment ${p.reference} (${p.user_email}) for good?\n\nUse this for test orders. It removes the record only: a plan it already turned on stays on.`)) return
    setActioning(p.reference)
    setFlash(null)
    try {
      const res = await fetch(`/api/admin/payments/${p.id}`, { method: 'DELETE' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) setFlash({ kind: 'err', msg: data.message || data.error || 'Delete failed.' })
      else { setFlash({ kind: 'ok', msg: `Deleted ${p.reference}.` }); await load(tab) }
    } catch {
      setFlash({ kind: 'err', msg: 'Network error.' })
    } finally {
      setActioning(null)
    }
  }

  // ── Auth states ───────────────────────────────────────────────────────────
  if (authState === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 size={28} className="animate-spin text-primary" />
      </div>
    )
  }
  if (authState === 'anon') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md">
          <ShieldCheck size={40} className="text-primary mx-auto mb-4" />
          <h1 className="text-2xl font-black text-navy mb-2">Admin area</h1>
          <p className="text-gray-500 mb-6">Sign in with an authorised admin account to continue.</p>
          <Link href="/login?next=%2Fadmin%2Fpayments" className="bg-primary text-white px-6 py-3 rounded-xl font-bold inline-flex items-center gap-2">Sign in</Link>
        </div>
      </div>
    )
  }
  if (authState === 'forbidden') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md">
          <XCircle size={40} className="text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-black text-navy mb-2">Not authorised</h1>
          <p className="text-gray-500 mb-6">
            Your account does not have Payments access. Ask an owner to add it at Admin, Team access.
          </p>
          <Link href="/dashboard" className="text-primary font-semibold">Back to dashboard</Link>
        </div>
      </div>
    )
  }

  // ── Main admin UI ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary">
            <ArrowLeft size={14} />
            Back to dashboard
          </Link>
          <h1 className="text-lg font-black text-navy">Payments</h1>
          <div className="flex items-center gap-3">
            {access.full && <button
              onClick={sendTestEmail}
              disabled={testing}
              className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary disabled:opacity-50"
              title="Send a test notification through the same email pipeline customer payments use, so you can verify your inbox is receiving them."
            >
              <Send size={14} className={testing ? 'animate-pulse' : ''} />
              {testing ? 'Sending…' : 'Test email'}
            </button>}
            <button
              onClick={() => load(tab)}
              className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary"
            >
              <RefreshCw size={14} className={listLoading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {canApprove && (
          <details className="mb-5 rounded-xl border border-gray-200 bg-white p-4">
            <summary className="cursor-pointer text-sm font-semibold text-navy">Record a completed Selar sale</summary>
            <form onSubmit={recordSelar} className="mt-3 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm text-gray-700">Selar buyer email
                  <input className="mt-1 block w-full rounded-lg border px-3 py-2" type="email" name="email" required maxLength={254} />
                </label>
                <label className="text-sm text-gray-700">Selar order reference
                  <input className="mt-1 block w-full rounded-lg border px-3 py-2" name="receipt" required maxLength={80} />
                </label>
              </div>
              <label className="flex items-start gap-2 text-sm text-gray-700">
                <input className="mt-1" type="checkbox" name="confirmed" required />
                I verified that this buyer completed payment for the Lenga Maps US$5 pass in Selar Sales.
              </label>
              <button disabled={recordingSelar} className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                {recordingSelar ? 'Recording…' : 'Record sale and activate access'}
              </button>
            </form>
          </details>
        )}
        {/* tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {TABS.map((t) => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition ${
                  active ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {t.label}
              </button>
            )
          })}
        </div>

        {(tab === 'verified' || tab === 'all') && payments.some((p) => p.status === 'verified') && (() => {
          const v = payments.filter((p) => p.status === 'verified')
          const usd = v.filter((p) => p.currency !== 'ZMW').reduce((n, p) => n + (p.amount_usd ?? 0), 0)
          const zmw = v.filter((p) => p.currency === 'ZMW').reduce((n, p) => n + (p.amount_zmw ?? 0), 0)
          return (
            <p className="mb-4 text-sm text-gray-600">
              Verified in this list: <strong className="text-navy">{[usd && `$${usd.toLocaleString()}`, zmw && `K${zmw.toLocaleString()}`].filter(Boolean).join(' + ') || '0'}</strong> from {v.length} payment{v.length === 1 ? '' : 's'} (latest 100).
            </p>
          )
        })()}

        {flash && (
          <div className={`mb-4 flex items-center gap-2 px-4 py-3 rounded-xl text-sm ${
            flash.kind === 'ok'
              ? 'bg-green-50 border border-green-200 text-green-800'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {flash.kind === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {flash.msg}
          </div>
        )}

        {listLoading ? (
          <div className="py-16 flex justify-center">
            <Loader2 size={24} className="animate-spin text-primary" />
          </div>
        ) : payments.length === 0 ? (
          <div className="py-16 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">
            No payments with status &ldquo;{tab}&rdquo;.
          </div>
        ) : (
          <div className="space-y-4">
            {payments.map((p) => (
              <PaymentCard
                key={p.id}
                p={p}
                isRejecting={rejectingRef === p.reference}
                rejectNote={rejectNote}
                setRejectNote={setRejectNote}
                startReject={() => { setRejectingRef(p.reference); setRejectNote('') }}
                cancelReject={() => { setRejectingRef(null); setRejectNote('') }}
                confirmReject={() => act(p.reference, 'reject', rejectNote)}
                verify={() => act(p.reference, 'verify')}
                canApprove={canApprove}
                onDelete={access.full ? () => remove(p) : undefined}
                busy={actioning === p.reference}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Single payment card ─────────────────────────────────────────────────────

function PaymentCard({
  p, isRejecting, rejectNote, setRejectNote,
  startReject, cancelReject, confirmReject, verify, canApprove, onDelete, busy,
}: {
  p: Payment
  isRejecting: boolean
  rejectNote: string
  setRejectNote: (v: string) => void
  startReject: () => void
  cancelReject: () => void
  confirmReject: () => void
  verify: () => void
  canApprove: boolean
  onDelete?: () => void
  busy: boolean
}) {
  const amount = p.currency === 'ZMW' ? `K${p.amount_zmw}` : `$${p.amount_usd}`
  const fullName =
    [p.profile_first_name, p.profile_last_name].filter(Boolean).join(' ').trim() ||
    p.profile_full_name || p.user_name || p.sender_name || '—'
  const country = p.profile_country || p.country_name || ''
  const badge =
    p.status === 'pending'  ? { bg: 'bg-amber-50 border-amber-200 text-amber-700', icon: <Clock size={14} />, label: 'Pending' } :
    p.status === 'verified' ? { bg: 'bg-green-50 border-green-200 text-green-700', icon: <CheckCircle2 size={14} />, label: 'Verified' } :
                              { bg: 'bg-red-50 border-red-200 text-red-700',       icon: <XCircle size={14} />,       label: 'Rejected' }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
    >
      <div className="grid md:grid-cols-[280px,1fr] gap-0">
        {/* screenshot */}
        <div className="relative bg-gray-100 aspect-[3/4] md:aspect-auto md:min-h-[240px]">
          {p.screenshot_url ? (
            <a href={p.screenshot_url} target="_blank" rel="noopener noreferrer">
              <Image
                src={p.screenshot_url}
                alt={`screenshot ${p.reference}`}
                fill
                className="object-contain"
                unoptimized
              />
            </a>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs">No screenshot</div>
          )}
        </div>

        {/* details */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                  {badge.icon} {badge.label}
                </span>
                <span className="text-xs text-gray-400 font-mono">{p.reference}</span>
              </div>
              <h3 className="font-black text-navy text-lg">
                {p.plan.toUpperCase()} · {p.account_type} · <span className="text-accent">{amount}</span>
              </h3>
            </div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-gray-400">
              {p.payment_method}{p.region ? ` · ${p.region}` : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-4 text-sm text-gray-600 mb-4">
            <InfoRow icon={<User size={13} />}     label="Name"     value={fullName} />
            <InfoRow icon={<Mail size={13} />}     label="Email"    value={p.user_email} />
            {country && <InfoRow icon={<Globe2 size={13} />} label="Country" value={country} />}
            {p.profile_sector && <InfoRow icon={<Briefcase size={13} />} label="Sector" value={sectorLabel(p.profile_sector)} />}
            {p.sender_name && <InfoRow icon={<User size={13} />} label="On acct" value={p.sender_name} />}
            {p.sender_phone && <InfoRow icon={<Phone size={13} />} label="Phone" value={p.sender_phone} />}
            <InfoRow icon={<Hash size={13} />}     label="Txn ref"  value={p.txn_reference || '—'} />
            <InfoRow icon={<Calendar size={13} />} label="Submitted" value={new Date(p.submitted_at).toLocaleString()} />
            {p.verified_at && <InfoRow icon={<Calendar size={13} />} label={p.status === 'verified' ? 'Verified' : 'Decided'} value={new Date(p.verified_at).toLocaleString()} />}
            {p.admin_note && <InfoRow icon={<AlertCircle size={13} />} label="Note" value={p.admin_note} />}
          </div>

          {p.status === 'pending' && !canApprove && (
            <p className="text-xs text-gray-500">Waiting for an owner to approve.</p>
          )}
          {p.status === 'pending' && canApprove && (
            isRejecting ? (
              <div className="space-y-2">
                <textarea
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  placeholder="Reason (shown to the customer) — e.g. Screenshot unreadable, amount too low, wrong recipient."
                  rows={2}
                  className="w-full text-sm px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400"
                />
                <div className="flex gap-2">
                  <button
                    onClick={confirmReject}
                    disabled={busy}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-red-600 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-red-700 disabled:opacity-50"
                  >
                    {busy ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                    Confirm reject
                  </button>
                  <button
                    onClick={cancelReject}
                    disabled={busy}
                    className="flex-1 text-sm font-semibold text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={verify}
                  disabled={busy}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-green-600 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-green-700 disabled:opacity-50"
                >
                  {busy ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                  Approve &amp; activate
                </button>
                <button
                  onClick={startReject}
                  disabled={busy}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-white border border-red-200 text-red-600 text-sm font-bold py-2.5 rounded-xl hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle size={14} /> Reject
                </button>
              </div>
            )
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              disabled={busy}
              className="mt-3 inline-flex items-center gap-1 text-xs text-gray-400 hover:text-red-600 disabled:opacity-50"
              title="Delete this record (for test orders)"
            >
              <Trash2 size={12} /> Delete (test order)
            </button>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <span className="text-gray-400 shrink-0">{icon}</span>
      <span className="text-gray-400 text-xs shrink-0">{label}:</span>
      <span className="truncate font-medium text-gray-700">{value}</span>
    </div>
  )
}

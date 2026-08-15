import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { getBookings, submitTransactionId } from '../api/bookings'
import type { Booking, BookingStatus } from '../types'
import HeroBanner from '../components/HeroBanner'
import StatusPills from '../components/StatusPills'

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-4 py-2 text-sm ${isActive ? 'bg-gold text-bg' : 'text-muted hover:text-white'}`

function hasBankDetails(booking: Booking) {
  return Boolean(booking.bank_account_number)
}

function PaymentPanel({
  booking,
  onUpdated,
}: {
  booking: Booking
  onUpdated: (next: Booking) => void
}) {
  const [txn, setTxn] = useState(booking.transaction_id ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const canSubmit = booking.status === 'requested'

  const onSubmit = async () => {
    const value = txn.trim()
    if (!value) {
      setError('Enter the transaction / UTR ID from your payment.')
      return
    }
    setSaving(true)
    setError('')
    setOk('')
    try {
      const next = await submitTransactionId(booking.id, value)
      onUpdated(next)
      setOk('Transaction ID submitted. Fly Kuber will verify and confirm your package.')
    } catch {
      setError('Could not save transaction ID. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-4 rounded-lg border border-gold/30 bg-bg/40 p-4 text-sm">
      <p className="font-medium text-gold">Advance payment (25%)</p>
      <p className="mt-1 text-muted">
        Package total ₹{booking.amount.toLocaleString('en-IN')} · Pay now ₹
        {(booking.deposit_amount ?? 0).toLocaleString('en-IN')} · Remaining at least 15 days before departure ₹
        {(booking.balance_amount ?? 0).toLocaleString('en-IN')}
      </p>
      <dl className="mt-3 grid gap-1 text-xs text-muted sm:grid-cols-2">
        <p><span className="text-white">Bank:</span> {booking.bank_name}</p>
        <p><span className="text-white">Account holder:</span> {booking.bank_account_name}</p>
        <p><span className="text-white">Account number:</span> {booking.bank_account_number}</p>
        <p><span className="text-white">IFSC:</span> {booking.bank_ifsc}</p>
        {booking.bank_branch && <p><span className="text-white">Branch:</span> {booking.bank_branch}</p>}
        {booking.upi_id && <p><span className="text-white">UPI:</span> {booking.upi_id}</p>}
      </dl>
      {canSubmit ? (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="min-w-[12rem] flex-1 text-xs text-muted">
            Transaction / UTR ID
            <input
              value={txn}
              onChange={(e) => setTxn(e.target.value)}
              placeholder="Paste transaction ID"
              className="mt-1 w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold"
            />
          </label>
          <button
            type="button"
            disabled={saving || !txn.trim()}
            onClick={() => void onSubmit()}
            className="rounded-md bg-gold px-4 py-2 text-sm font-semibold text-bg disabled:opacity-40"
          >
            {saving ? 'Saving…' : booking.transaction_id ? 'Update ID' : 'Submit ID'}
          </button>
        </div>
      ) : booking.transaction_id ? (
        <p className="mt-3 text-xs text-muted">Recorded transaction ID: {booking.transaction_id}</p>
      ) : null}
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      {ok && <p className="mt-2 text-xs text-emerald-400">{ok}</p>}
    </div>
  )
}

export default function Track() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all')

  useEffect(() => {
    const params = filter === 'all' ? undefined : { status: filter }
    void getBookings(params).then(setBookings).catch(() => setBookings([]))
  }, [filter])

  const replaceBooking = (next: Booking) => {
    setBookings((prev) => prev.map((b) => (b.id === next.id ? next : b)))
  }

  return (
    <div>
      <HeroBanner label="Track" title="Track Bookings" subtitle="Monitor the status of your pilgrimage journeys." />
      <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <nav className="mb-8 flex flex-wrap gap-2">
          <NavLink to="/account" end className={tabClass}>Dashboard</NavLink>
          <NavLink to="/account/track" className={tabClass}>Track</NavLink>
          <NavLink to="/account/history" className={tabClass}>History</NavLink>
          <NavLink to="/account/profile" className={tabClass}>Profile</NavLink>
        </nav>

        <div className="mb-6">
          <label className="mr-3 text-sm text-muted">Filter:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value as BookingStatus | 'all')}
            className="rounded-md border border-white/10 bg-card px-3 py-2 text-sm text-white">
            <option value="all">All</option>
            <option value="requested">Requested</option>
            <option value="confirmed">Confirmed</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="rounded-xl border border-white/10 bg-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-serif text-lg text-gold">{b.booking_id}</p>
                  <p className="text-sm text-white">{b.package_name}</p>
                  <p className="text-sm text-muted">{b.travel_date} · ₹{b.amount.toLocaleString('en-IN')}</p>
                  <p className="mt-2 text-xs text-muted">Status updates are managed by Fly Kuber staff.</p>
                </div>
                <StatusPills current={b.status} />
              </div>
              {hasBankDetails(b) && <PaymentPanel booking={b} onUpdated={replaceBooking} />}
            </div>
          ))}
          {bookings.length === 0 && <p className="text-muted">No bookings found.</p>}
        </div>
      </section>
    </div>
  )
}

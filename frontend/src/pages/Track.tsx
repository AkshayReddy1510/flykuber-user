import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { getBookings } from '../api/bookings'
import type { Booking, BookingStatus } from '../types'
import HeroBanner from '../components/HeroBanner'
import StatusPills from '../components/StatusPills'

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-4 py-2 text-sm ${isActive ? 'bg-gold text-bg' : 'text-muted hover:text-white'}`

export default function Track() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all')

  useEffect(() => {
    const params = filter === 'all' ? undefined : { status: filter }
    void getBookings(params).then(setBookings).catch(() => setBookings([]))
  }, [filter])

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
            </div>
          ))}
          {bookings.length === 0 && <p className="text-muted">No bookings found.</p>}
        </div>
      </section>
    </div>
  )
}

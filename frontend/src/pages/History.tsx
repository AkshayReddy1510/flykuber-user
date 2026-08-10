import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { getBookings } from '../api/bookings'
import type { Booking } from '../types'
import HeroBanner from '../components/HeroBanner'

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-4 py-2 text-sm ${isActive ? 'bg-gold text-bg' : 'text-muted hover:text-white'}`

export default function History() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [search, setSearch] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const load = () => {
    void getBookings({
      search: search || undefined,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
    }).then(setBookings).catch(() => setBookings([]))
  }

  useEffect(() => { load() }, [])

  return (
    <div>
      <HeroBanner label="History" title="Booking History" subtitle="Search and review past pilgrimage bookings." />
      <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <nav className="mb-8 flex flex-wrap gap-2">
          <NavLink to="/account" end className={tabClass}>Dashboard</NavLink>
          <NavLink to="/account/track" className={tabClass}>Track</NavLink>
          <NavLink to="/account/history" className={tabClass}>History</NavLink>
          <NavLink to="/account/profile" className={tabClass}>Profile</NavLink>
        </nav>

        <div className="mb-6 flex flex-wrap gap-4">
          <input placeholder="Search booking ID or package..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="rounded-md border border-white/10 bg-card px-3 py-2 text-sm text-white outline-none focus:border-gold" />
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
            className="min-w-[10.5rem] rounded-md border border-white/10 bg-card px-3 py-2 text-sm text-white" />
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
            className="min-w-[10.5rem] rounded-md border border-white/10 bg-card px-3 py-2 text-sm text-white" />
          <button onClick={load} className="rounded-md bg-gold px-4 py-2 text-sm font-semibold text-bg">Search</button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-cardAlt text-muted">
              <tr>
                <th className="px-4 py-3">Booking ID</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-t border-white/10 bg-card">
                  <td className="px-4 py-3 text-gold">{b.booking_id}</td>
                  <td className="px-4 py-3">{b.package_name}</td>
                  <td className="px-4 py-3">{b.travel_date}</td>
                  <td className="px-4 py-3">₹{b.amount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 capitalize">{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {bookings.length === 0 && <p className="p-6 text-muted">No bookings found.</p>}
        </div>
      </section>
    </div>
  )
}

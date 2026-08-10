import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getBookings, getBookingSummary } from '../api/bookings'
import type { Booking, BookingSummary } from '../types'
import HeroBanner from '../components/HeroBanner'
import StatusPills from '../components/StatusPills'

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-4 py-2 text-sm ${isActive ? 'bg-gold text-bg' : 'text-muted hover:text-white'}`

export default function Dashboard() {
  const { user } = useAuth()
  const [summary, setSummary] = useState<BookingSummary | null>(null)
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null)

  useEffect(() => {
    void getBookingSummary().then(setSummary).catch(() => setSummary(null))
    void getBookings({ status: 'confirmed' })
      .then((bookings) => setActiveBooking(bookings[0] ?? null))
      .catch(() => setActiveBooking(null))
  }, [])

  return (
    <div>
      <HeroBanner label="My Account" title={`Welcome, ${user?.full_name?.split(' ')[0] ?? 'Guest'}`} subtitle="Manage your bookings and profile." />
      <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <nav className="mb-8 flex flex-wrap gap-2">
          <NavLink to="/account" end className={tabClass}>Dashboard</NavLink>
          <NavLink to="/account/track" className={tabClass}>Track</NavLink>
          <NavLink to="/account/history" className={tabClass}>History</NavLink>
          <NavLink to="/account/profile" className={tabClass}>Profile</NavLink>
        </nav>

        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Upcoming', value: summary?.upcoming ?? 0 },
            { label: 'Completed', value: summary?.completed ?? 0 },
            { label: 'Cancelled', value: summary?.cancelled ?? 0 },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-white/10 bg-card p-6 text-center">
              <p className="font-serif text-3xl text-gold">{s.value}</p>
              <p className="mt-1 text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </div>

        {activeBooking ? (
          <div className="rounded-xl border border-gold/30 bg-cardAlt p-6">
            <h3 className="font-serif text-xl text-white">Active Booking</h3>
            <p className="mt-2 text-sm text-muted">{activeBooking.booking_id} · {activeBooking.package_name}</p>
            <p className="mt-1 text-sm">{activeBooking.travel_date} · {activeBooking.passengers} passengers</p>
            <div className="mt-4"><StatusPills current={activeBooking.status} /></div>
          </div>
        ) : (
          <p className="text-muted">No active bookings. <a href="/packages" className="text-gold">Book now</a></p>
        )}
      </section>
    </div>
  )
}

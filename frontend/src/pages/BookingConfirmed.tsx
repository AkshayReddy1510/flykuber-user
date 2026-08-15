import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getBooking } from '../api/bookings'
import type { Booking } from '../types'
import HeroBanner from '../components/HeroBanner'
import StatusPills from '../components/StatusPills'
import Button from '../components/Button'

export default function BookingConfirmed() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const [booking, setBooking] = useState<Booking | null>(null)

  useEffect(() => {
    if (bookingId) void getBooking(bookingId).then(setBooking).catch(() => setBooking(null))
  }, [bookingId])

  if (!booking) {
    return <div className="py-20 text-center text-muted">Loading booking...</div>
  }

  return (
    <div>
      <HeroBanner label="Success" title="Booking Confirmed" subtitle="Your pilgrimage journey has been scheduled." />
      <section className="mx-auto max-w-lg px-4 py-16">
        <div className="rounded-xl border border-gold/40 bg-card p-8 text-center">
          <p className="text-xs uppercase tracking-widest text-muted">Booking ID</p>
          <p className="mt-2 font-serif text-3xl text-gold">{booking.booking_id}</p>
          <div className="mt-6 text-left text-sm">
            <p><span className="text-muted">Package:</span> {booking.package_name}</p>
            <p className="mt-2"><span className="text-muted">Date:</span> {booking.travel_date}</p>
            <p className="mt-2"><span className="text-muted">Lead traveler:</span> {booking.traveler_name}</p>
            <p className="mt-2"><span className="text-muted">Passengers:</span> {booking.passengers}</p>
            <p className="mt-2"><span className="text-muted">Amount:</span> ₹{booking.amount.toLocaleString('en-IN')}</p>
            {booking.deposit_amount != null && (
              <p className="mt-2 text-muted">
                Advance (25%): ₹{booking.deposit_amount.toLocaleString('en-IN')} · Remaining at least 15 days before departure: ₹
                {(booking.balance_amount ?? 0).toLocaleString('en-IN')}
              </p>
            )}
          </div>
          <p className="mt-4 text-sm text-muted">
            Your request is received. Bank details for the 25% advance will be emailed, and you can paste the transaction ID under Track Bookings.
          </p>
          <div className="mt-6 flex justify-center">
            <StatusPills current={booking.status} />
          </div>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button to="/account/track">Track Booking</Button>
          <Button to="/account/history" variant="secondary">View History</Button>
          <Link to="/account" className="text-sm text-gold hover:underline">Go to Dashboard</Link>
        </div>
      </section>
    </div>
  )
}

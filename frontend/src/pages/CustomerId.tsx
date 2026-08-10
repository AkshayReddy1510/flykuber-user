import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import HeroBanner from '../components/HeroBanner'
import Button from '../components/Button'

export default function CustomerId() {
  const { user } = useAuth()
  const [copied, setCopied] = useState(false)

  const copyId = async () => {
    if (!user?.customer_id) return
    await navigator.clipboard.writeText(user.customer_id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      <HeroBanner label="Welcome" title="Your Customer ID" subtitle="Save this ID for all future bookings and support." />
      <section className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-xl border-2 border-dashed border-gold bg-card p-10">
          <p className="text-xs uppercase tracking-widest text-muted">Customer ID</p>
          <p className="mt-4 font-serif text-3xl text-gold">{user?.customer_id}</p>
          <button onClick={copyId} className="mt-6 text-sm text-muted hover:text-gold">
            {copied ? 'Copied!' : 'Copy ID'}
          </button>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button to="/packages">Start Booking</Button>
          <Button to="/account" variant="secondary">Go to Dashboard</Button>
          <Button to="/account/profile" variant="ghost">View Profile</Button>
        </div>
      </section>
    </div>
  )
}

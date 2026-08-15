import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { submitContact } from '../api/contact'
import { CONTACT } from '../data/contact'
import HeroBanner from '../components/HeroBanner'
import Button from '../components/Button'

export default function Contact() {
  const [searchParams] = useSearchParams()
  const packageName = searchParams.get('package')?.trim() || ''
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    customer_id: '',
    message: packageName
      ? `Inquiry about ${packageName} package — please share details and pricing.`
      : '',
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    try {
      await submitContact({
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        customer_id: form.customer_id || undefined,
        message: form.message,
      })
      setStatus('success')
      setForm({
        full_name: '',
        email: '',
        phone: '',
        customer_id: '',
        message: packageName
          ? `Inquiry about ${packageName} package — please share details and pricing.`
          : '',
      })
    } catch {
      setStatus('error')
    }
  }

  return (
    <div>
      <HeroBanner label="Contact" title="Get in Touch" subtitle="Our concierge team is ready to assist you." />
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 lg:grid-cols-2 lg:px-8">
        <div className="rounded-xl border border-white/10 bg-card p-8">
          <h2 className="font-serif text-2xl text-gold">Contact Information</h2>
          <ul className="mt-6 space-y-4 text-sm text-muted">
            <li>
              <span className="text-white">Phone:</span>{' '}
              <a href={CONTACT.phoneHref} className="hover:text-gold">{CONTACT.phoneDisplay}</a>
            </li>
            <li><span className="text-white">Info:</span> {CONTACT.infoEmail}</li>
            <li><span className="text-white">Sales:</span> {CONTACT.salesEmail}</li>
            <li><span className="text-white">Reservations:</span> {CONTACT.reservationEmail}</li>
            <li><span className="text-white">Office hours:</span> {CONTACT.hours}</li>
            <li>
              <span className="text-white">Location:</span> {CONTACT.address}
            </li>
          </ul>
        </div>
        <form onSubmit={handleSubmit} className="rounded-xl border border-white/10 bg-cardAlt p-8">
          {['full_name', 'email', 'phone', 'customer_id'].map((field) => (
            <div key={field} className="mb-4">
              <label className="mb-1 block text-xs uppercase text-muted">{field.replace('_', ' ')}</label>
              <input
                required={field !== 'customer_id'}
                value={form[field as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold"
              />
            </div>
          ))}
          <div className="mb-4">
            <label className="mb-1 block text-xs uppercase text-muted">Message</label>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold"
            />
          </div>
          <Button type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Sending...' : 'Send Message'}</Button>
          {status === 'success' && <p className="mt-3 text-sm text-green-400">Message sent successfully!</p>}
          {status === 'error' && <p className="mt-3 text-sm text-red-400">Failed to send. Please try again.</p>}
        </form>
      </section>
    </div>
  )
}

import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { forgotPassword } from '../api/auth'
import { getRememberedEmail, getRememberedPhone } from '../utils/authStorage'
import HeroBanner from '../components/HeroBanner'
import Button from '../components/Button'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: getRememberedEmail(),
    phone: getRememberedPhone(),
    new_password: '',
    confirm: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (form.new_password !== form.confirm) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    setError('')
    try {
      await forgotPassword({
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        new_password: form.new_password,
      })
      navigate('/login', { state: { message: 'Password reset successfully. Please sign in with your new password.' } })
    } catch {
      setError('Email and phone number do not match our records.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <HeroBanner
        label="Account Recovery"
        title="Reset Password"
        subtitle="Enter your email, mobile number, and a new password."
      />
      <section className="mx-auto max-w-md px-4 py-16">
        <form onSubmit={handleSubmit} className="rounded-xl border border-white/10 bg-card p-8">
          <div className="mb-4">
            <label className="mb-1 block text-xs uppercase text-muted">Email</label>
            <input
              type="email"
              required
              autoComplete="username"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold"
            />
          </div>
          <div className="mb-4">
            <label className="mb-1 block text-xs uppercase text-muted">Your mobile number</label>
            <input
              type="tel"
              required
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="e.g. 9876543210 or +91 9876543210"
              className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold"
            />
          </div>
          <div className="mb-4">
            <label className="mb-1 block text-xs uppercase text-muted">New password</label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={form.new_password}
              onChange={(e) => setForm({ ...form, new_password: e.target.value })}
              className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold"
            />
          </div>
          <div className="mb-6">
            <label className="mb-1 block text-xs uppercase text-muted">Confirm new password</label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Resetting...' : 'Reset Password'}
          </Button>
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
          <p className="mt-4 text-center text-sm text-muted">
            Remember your password?{' '}
            <Link to="/login" className="text-gold hover:underline">Back to Login</Link>
          </p>
        </form>
      </section>
    </div>
  )
}

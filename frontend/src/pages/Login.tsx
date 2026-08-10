import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getRememberedEmail } from '../utils/authStorage'
import HeroBanner from '../components/HeroBanner'
import Button from '../components/Button'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const successMessage = (location.state as { message?: string } | null)?.message
  const [email, setEmail] = useState(() => getRememberedEmail())
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login({ email: email.trim().toLowerCase(), password })
      navigate('/account')
    } catch {
      setError('Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <HeroBanner label="Welcome Back" title="Login" subtitle="Access your Fly Kuber account." />
      <section className="mx-auto max-w-md px-4 py-16">
        <form onSubmit={handleSubmit} className="rounded-xl border border-white/10 bg-card p-8">
          {successMessage && <p className="mb-4 text-sm text-gold">{successMessage}</p>}
          <div className="mb-4">
            <label className="mb-1 block text-xs uppercase text-muted">Email</label>
            <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold" />
          </div>
          <div className="mb-2">
            <label className="mb-1 block text-xs uppercase text-muted">Password</label>
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold" />
          </div>
          <p className="mb-6 text-right text-sm">
            <Link to="/forgot-password" className="text-gold hover:underline">Forgot your password?</Link>
          </p>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</Button>
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
          <p className="mt-4 text-center text-sm text-muted">
            New to Fly Kuber?{' '}
            <Link to="/register" className="text-gold hover:underline">Create an account</Link>
          </p>
        </form>
      </section>
    </div>
  )
}

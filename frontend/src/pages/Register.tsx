import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { useAuth } from '../context/AuthContext'
import { registerResendOtp, registerSendOtp } from '../api/auth'
import { getRememberedEmail, getRememberedPhone } from '../utils/authStorage'
import HeroBanner from '../components/HeroBanner'
import Button from '../components/Button'

type Step = 'form' | 'otp'

export default function Register() {
  const { completeRegistration } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('form')
  const [form, setForm] = useState(() => ({
    full_name: '',
    email: getRememberedEmail(),
    phone: getRememberedPhone(),
    password: '',
    confirm: '',
  }))
  const [otp, setOtp] = useState('')
  const [devOtp, setDevOtp] = useState<string | null>(null)
  const [terms, setTerms] = useState(false)
  const [error, setError] = useState('')
  const [emailAlreadyRegistered, setEmailAlreadyRegistered] = useState(false)
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(id)
  }, [cooldown])

  const registrationPayload = () => ({
    full_name: form.full_name.trim(),
    email: form.email.trim().toLowerCase(),
    phone: form.phone.trim(),
    password: form.password,
  })

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setError('Passwords do not match')
      return
    }
    if (!terms) {
      setError('Please accept the terms and conditions')
      return
    }
    setLoading(true)
    setError('')
    setEmailAlreadyRegistered(false)
    try {
      const res = await registerSendOtp(registrationPayload())
      setDevOtp(res.otp ?? null)
      setStep('otp')
      setCooldown(60)
    } catch (err) {
      if (
        isAxiosError(err) &&
        err.response?.status === 400 &&
        String(err.response.data?.detail ?? '').toLowerCase().includes('already registered')
      ) {
        setEmailAlreadyRegistered(true)
        setError('This email is already registered. Please sign in instead.')
      } else if (isAxiosError(err) && err.response?.status === 429) {
        setError(String(err.response.data?.detail ?? 'Please wait before requesting another code'))
      } else if (isAxiosError(err) && err.response?.status === 503) {
        setError('Unable to send verification email. Please try again shortly.')
      } else {
        setError('Could not send verification code. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault()
    if (otp.trim().length !== 6) {
      setError('Enter the 6-digit code from your email')
      return
    }
    setLoading(true)
    setError('')
    try {
      await completeRegistration(
        { email: form.email.trim().toLowerCase(), otp: otp.trim() },
        form.phone,
      )
      navigate('/customer-id')
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 400) {
        setError(String(err.response.data?.detail ?? 'Invalid or expired verification code'))
      } else {
        setError('Verification failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (cooldown > 0) return
    setLoading(true)
    setError('')
    try {
      const res = await registerResendOtp(registrationPayload())
      setDevOtp(res.otp ?? null)
      setCooldown(60)
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 429) {
        setError(String(err.response.data?.detail ?? 'Please wait before requesting another code'))
      } else {
        setError('Could not resend code. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <HeroBanner
        label="Join Fly Kuber"
        title="Create Account"
        subtitle={
          step === 'form'
            ? 'Sign up and receive your unique Customer ID.'
            : 'Enter the verification code sent to your email.'
        }
      />
      <section className="mx-auto max-w-lg px-4 py-16">
        {step === 'form' ? (
          <form onSubmit={handleSendOtp} className="rounded-xl border border-white/10 bg-card p-8">
            {(['full_name', 'email', 'phone', 'password', 'confirm'] as const).map((field) => (
              <div key={field} className="mb-4">
                <label className="mb-1 block text-xs uppercase text-muted">
                  {field === 'phone' ? 'Your mobile number' : field.replace('_', ' ')}
                </label>
                <input
                  type={field.includes('password') ? 'password' : field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
                  required
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  placeholder={field === 'phone' ? 'e.g. 9876543210 or +91 9876543210' : undefined}
                  autoComplete={field === 'phone' ? 'tel' : field === 'email' ? 'email' : undefined}
                  className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold"
                />
              </div>
            ))}
            <label className="mb-6 flex items-start gap-2 text-sm text-muted">
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-1" />
              I agree to the terms and conditions
            </label>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Sending code...' : 'Send verification code'}
            </Button>
            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
            {emailAlreadyRegistered && (
              <p className="mt-2 text-center text-sm text-muted">
                <Link to="/login" className="text-gold hover:underline">Go to Login</Link>
              </p>
            )}
            <p className="mt-4 text-center text-sm text-muted">
              Already have an account? <Link to="/login" className="text-gold hover:underline">Login</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="rounded-xl border border-white/10 bg-card p-8">
            <p className="mb-4 text-sm text-muted">
              We sent a 6-digit code to <span className="text-white">{form.email.trim().toLowerCase()}</span>
            </p>
            {devOtp && (
              <p className="mb-4 rounded-md border border-gold/30 bg-gold/10 px-3 py-2 text-sm text-gold">
                Dev OTP: {devOtp}
              </p>
            )}
            <div className="mb-4">
              <label className="mb-1 block text-xs uppercase text-muted">Verification code</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                autoComplete="one-time-code"
                className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-center text-lg tracking-[0.4em] text-white outline-none focus:border-gold"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & create account'}
            </Button>
            <div className="mt-4 flex flex-col items-center gap-2 text-sm text-muted">
              <button
                type="button"
                onClick={() => void handleResend()}
                disabled={loading || cooldown > 0}
                className="text-gold hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('form')
                  setOtp('')
                  setDevOtp(null)
                  setError('')
                }}
                className="hover:underline"
              >
                Edit registration details
              </button>
            </div>
            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
          </form>
        )}
      </section>
    </div>
  )
}

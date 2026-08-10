import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { useAuth } from '../context/AuthContext'
import { changePassword } from '../api/auth'
import { getProfile, updateProfile } from '../api/profile'
import { setRememberedPhone } from '../utils/authStorage'
import HeroBanner from '../components/HeroBanner'
import Button from '../components/Button'

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-4 py-2 text-sm ${isActive ? 'bg-gold text-bg' : 'text-muted hover:text-white'}`

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', email: '', phone: '' })
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm: '',
  })
  const [message, setMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  useEffect(() => {
    void getProfile()
      .then((p) => setForm({ full_name: p.full_name, email: p.email, phone: p.phone }))
      .catch(() => {
        if (user) setForm({ full_name: user.full_name, email: user.email, phone: user.phone })
      })
  }, [user])

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      await updateProfile({ full_name: form.full_name, phone: form.phone })
      setRememberedPhone(form.phone)
      setMessage('Profile updated successfully')
    } catch {
      setMessage('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault()
    if (passwordForm.new_password !== passwordForm.confirm) {
      setPasswordMessage('New passwords do not match')
      return
    }
    if (passwordForm.current_password === passwordForm.new_password) {
      setPasswordMessage('New password must be different from current password')
      return
    }
    setPasswordLoading(true)
    setPasswordMessage('')
    try {
      await changePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      })
      setPasswordForm({ current_password: '', new_password: '', confirm: '' })
      setPasswordMessage('Password changed successfully')
    } catch (err) {
      const detail = isAxiosError(err) ? String(err.response?.data?.detail ?? '') : ''
      setPasswordMessage(detail || 'Could not change password. Check your current password.')
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div>
      <HeroBanner label="Profile" title="Your Profile" subtitle="Manage your account details." />
      <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <nav className="mb-8 flex flex-wrap gap-2">
          <NavLink to="/account" end className={tabClass}>Dashboard</NavLink>
          <NavLink to="/account/track" className={tabClass}>Track</NavLink>
          <NavLink to="/account/history" className={tabClass}>History</NavLink>
          <NavLink to="/account/profile" className={tabClass}>Profile</NavLink>
        </nav>

        <form onSubmit={handleSave} className="mx-auto mb-8 max-w-lg rounded-xl border border-white/10 bg-card p-8">
          <div className="mb-6 rounded-lg border border-dashed border-gold/40 bg-cardAlt p-4">
            <p className="text-xs uppercase text-muted">Customer ID (immutable)</p>
            <p className="mt-1 font-serif text-xl text-gold">{user?.customer_id}</p>
          </div>
          {(['full_name'] as const).map((field) => (
            <div key={field} className="mb-4">
              <label className="mb-1 block text-xs uppercase text-muted">{field.replace('_', ' ')}</label>
              <input required value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold" />
            </div>
          ))}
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
            <label className="mb-1 block text-xs uppercase text-muted">email</label>
            <input value={form.email} readOnly
              className="w-full rounded-md border border-white/10 bg-bg/50 px-3 py-2 text-sm text-muted outline-none" />
          </div>
          <div className="flex flex-wrap gap-4">
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</Button>
            <Button type="button" variant="secondary" onClick={handleLogout}>Logout</Button>
          </div>
          {message && <p className="mt-4 text-sm text-gold">{message}</p>}
        </form>

        <form onSubmit={handlePasswordChange} className="mx-auto max-w-lg rounded-xl border border-white/10 bg-card p-8">
          <h3 className="mb-2 font-serif text-xl text-gold">Change Password</h3>
          <p className="mb-6 text-sm text-muted">Enter your current password, then choose a new one.</p>
          <div className="mb-4">
            <label className="mb-1 block text-xs uppercase text-muted">Current password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={passwordForm.current_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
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
              value={passwordForm.new_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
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
              value={passwordForm.confirm}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
              className="w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none focus:border-gold"
            />
          </div>
          <Button type="submit" disabled={passwordLoading}>
            {passwordLoading ? 'Updating...' : 'Update Password'}
          </Button>
          {passwordMessage && (
            <p className={`mt-4 text-sm ${passwordMessage.includes('success') ? 'text-gold' : 'text-red-400'}`}>
              {passwordMessage}
            </p>
          )}
        </form>
      </section>
    </div>
  )
}

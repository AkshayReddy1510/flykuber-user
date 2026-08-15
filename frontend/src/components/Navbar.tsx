import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from './Button'
import NotificationBell from './NotificationBell'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm transition ${isActive ? 'text-gold' : 'text-muted hover:text-white'}`

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block px-4 py-3 text-sm transition ${isActive ? 'text-gold' : 'text-muted hover:text-white'}`

export default function Navbar() {
  const { isAuthenticated, user } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <header className="border-b border-white/10 bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <img src="/images/logo.png" alt="Fly Kuber" className="h-10 w-auto" />
          <span className="font-serif text-xl font-bold text-gold">Fly Kuber</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/about" className={linkClass}>About Us</NavLink>
          <NavLink to="/packages" className={linkClass}>Packages</NavLink>
          <NavLink to="/contact" className={linkClass}>Contact Us</NavLink>
          {isAuthenticated && (
            <NavLink to="/account" className={linkClass}>Account</NavLink>
          )}
        </nav>
        <div className="flex items-center gap-3">
          {isAuthenticated && <NotificationBell />}
          {isAuthenticated && user && (
            <span className="hidden rounded-full border border-gold/40 bg-card px-3 py-1 font-serif text-xs text-gold sm:inline">
              {user.customer_id}
            </span>
          )}
          {!isAuthenticated ? (
            <>
              <Button to="/login" variant="secondary" className="px-4 py-2 text-xs">Login</Button>
              <Button to="/packages" className="px-4 py-2 text-xs">Book Now</Button>
            </>
          ) : (
            <Button to="/packages" className="px-4 py-2 text-xs">Book Now</Button>
          )}
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-white/15 text-muted hover:text-white md:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden>
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden>
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="border-t border-white/10 md:hidden" aria-label="Mobile">
          <div className="mx-auto max-w-7xl px-4 py-2 lg:px-8">
            <NavLink to="/" end className={mobileLinkClass} onClick={() => setMenuOpen(false)}>Home</NavLink>
            <NavLink to="/about" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>About Us</NavLink>
            <NavLink to="/packages" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>Packages</NavLink>
            <NavLink to="/contact" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>Contact Us</NavLink>
            {isAuthenticated && (
              <NavLink to="/account" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>Account</NavLink>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}

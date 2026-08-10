import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from './Button'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm transition ${isActive ? 'text-gold' : 'text-muted hover:text-white'}`

export default function Navbar() {
  const { isAuthenticated, user } = useAuth()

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
        </div>
      </div>
    </header>
  )
}

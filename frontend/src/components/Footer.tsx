import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="mb-8 flex items-start gap-3">
          <img src="/images/logo.png" alt="Fly Kuber" className="h-10 w-auto shrink-0" />
          <div>
            <h3 className="font-serif text-2xl text-gold">Fly Kuber</h3>
            <p className="mt-2 max-w-md text-sm text-muted">
              India&apos;s premier helicopter pilgrimage service.
            </p>
          </div>
        </div>
        <div className="mb-8 flex flex-wrap gap-6 text-sm">
          <Link to="/about" className="text-muted hover:text-gold">About</Link>
          <Link to="/packages" className="text-muted hover:text-gold">Packages</Link>
          <Link to="/contact" className="text-muted hover:text-gold">Contact</Link>
          <Link to="/login" className="text-muted hover:text-gold">Login</Link>
          <Link to="/register" className="text-muted hover:text-gold">Register</Link>
          <Link to="/account/history" className="text-muted hover:text-gold">Booking History</Link>
        </div>
        <p className="text-xs text-muted">© {new Date().getFullYear()} Fly Kuber. All rights reserved.</p>
      </div>
    </footer>
  )
}

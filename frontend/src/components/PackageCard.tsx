import { Link } from 'react-router-dom'
import type { Package } from '../types'
import { isCharterPricingPackage, isInquiryOnlyPackage } from '../data/packageDetails'
import Button from './Button'

interface PackageCardProps {
  pkg: Package
  showBook?: boolean
}

export default function PackageCard({ pkg, showBook = true }: PackageCardProps) {
  const inquiryOnly = isInquiryOnlyPackage(pkg)
  const charterPricing = isCharterPricingPackage(pkg)
  const price = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(pkg.price)

  return (
    <article className="overflow-hidden rounded-xl border border-white/10 bg-card transition hover:border-gold/40">
      <Link to={`/packages/${pkg.id}`} className="block">
        <img src={pkg.image_url} alt={pkg.name} className="h-48 w-full object-cover" />
        <div className="p-5 pb-0">
          <h3 className="font-serif text-xl text-white">{pkg.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-muted">{pkg.description}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-gold">
            <span className="rounded bg-cardAlt px-2 py-1">{pkg.duration}</span>
            <span className="rounded bg-cardAlt px-2 py-1">{pkg.capacity} seats</span>
          </div>
        </div>
      </Link>
      <div className="flex items-center justify-between p-5 pt-5">
        <Link to={`/packages/${pkg.id}`} className="font-serif text-lg text-gold hover:underline">
          {inquiryOnly ? 'On request' : price}
          {!inquiryOnly && charterPricing && (
            <span className="ml-2 font-sans text-xs font-normal text-muted">full charter</span>
          )}
        </Link>
        {showBook && !inquiryOnly && (
          <Button to={`/book?package=${pkg.id}`} variant="secondary" className="px-4 py-2 text-xs">
            Book
          </Button>
        )}
        {showBook && inquiryOnly && (
          <Button to={`/packages/${pkg.id}`} variant="secondary" className="px-4 py-2 text-xs">
            Details
          </Button>
        )}
      </div>
    </article>
  )
}

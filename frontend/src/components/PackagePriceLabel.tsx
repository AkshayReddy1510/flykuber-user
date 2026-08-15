import type { Package } from '../types'
import {
  formatInr,
  getPackageDetails,
  isCharterPricingPackage,
  type PackageDetailContent,
} from '../data/packageDetails'

interface PackagePriceLabelProps {
  pkg: Package
  details?: PackageDetailContent
  className?: string
}

export default function PackagePriceLabel({ pkg, details, className = '' }: PackagePriceLabelProps) {
  const resolved = details ?? getPackageDetails(pkg)
  const inquiryOnly = resolved?.inquiryOnly === true
  const charterPricing = isCharterPricingPackage(pkg)
  const perPerson = resolved?.perPersonLabel === true
  const listPrice = resolved?.listPrice
  const charterPrice = resolved?.charterPrice
  const showStrike = Boolean(listPrice && listPrice > pkg.price)

  if (inquiryOnly) {
    return (
      <span className={className}>
        On request
        {charterPricing && (
          <span className="ml-2 font-sans text-xs font-normal text-muted">full charter</span>
        )}
      </span>
    )
  }

  return (
    <span className={className}>
      {showStrike && listPrice != null && (
        <span className="mr-2 font-sans text-sm font-normal text-muted line-through">
          {formatInr(listPrice)}
        </span>
      )}
      {formatInr(pkg.price)}
      {perPerson && (
        <span className="ml-2 font-sans text-xs font-normal text-muted">per person</span>
      )}
      {charterPricing && !perPerson && (
        <span className="ml-2 font-sans text-xs font-normal text-muted">full charter</span>
      )}
      {charterPrice != null && (
        <span className="mt-1 block font-sans text-xs font-normal text-muted">
          Full charter {formatInr(charterPrice)}
        </span>
      )}
    </span>
  )
}

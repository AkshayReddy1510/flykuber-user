import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getPackage } from '../api/packages'
import type { Package } from '../types'
import { getPackageDetails, isCharterPricingPackage } from '../data/packageDetails'
import Button from '../components/Button'

export default function PackageDetail() {
  const { id } = useParams()
  const [pkg, setPkg] = useState<Package | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const packageId = Number(id)
    if (!packageId) {
      setError('Package not found.')
      return
    }
    void getPackage(packageId)
      .then(setPkg)
      .catch(() => setError('Package not found.'))
  }, [id])

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center lg:px-8">
        <p className="text-muted">{error}</p>
        <Button to="/packages" className="mt-6">Back to Packages</Button>
      </div>
    )
  }

  if (!pkg) {
    return <p className="px-4 py-20 text-center text-muted">Loading package…</p>
  }

  const details = getPackageDetails(pkg)
  const inquiryOnly = details?.inquiryOnly === true
  const charterPricing = isCharterPricingPackage(pkg)
  const contactHref = `/contact?package=${encodeURIComponent(pkg.name)}`
  const price = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(pkg.price)

  return (
    <div>
      <section className="relative min-h-[42vh] overflow-hidden">
        <img src={pkg.image_url} alt={pkg.name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/30" />
        <div className="relative z-10 mx-auto flex min-h-[42vh] max-w-5xl flex-col justify-end px-4 pb-12 lg:px-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">Package</p>
          <h1 className="font-serif text-4xl text-white md:text-5xl">{pkg.name}</h1>
          <p className="mt-3 max-w-2xl text-muted">{pkg.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded bg-cardAlt px-3 py-1 text-gold">{pkg.duration}</span>
            <span className="rounded bg-cardAlt px-3 py-1 text-gold">{pkg.capacity} seats</span>
            <span className="font-serif text-xl text-gold">
              {inquiryOnly ? 'On request' : price}
              {!inquiryOnly && charterPricing && (
                <span className="ml-2 font-sans text-sm font-normal text-muted">full charter</span>
              )}
            </span>
          </div>
          <div className="mt-6">
            {inquiryOnly ? (
              <Button to={contactHref}>Contact FlyKuber</Button>
            ) : (
              <Button to={`/book?package=${pkg.id}`}>Book this package</Button>
            )}
          </div>
        </div>
      </section>

      {details ? (
        <section className="mx-auto max-w-5xl space-y-12 px-4 py-14 lg:px-8">
          <div>
            <h2 className="font-serif text-2xl text-white">Overview</h2>
            <p className="mt-3 text-sm text-muted">
              <span className="text-white">Starting point:</span> {details.startingPoint}
            </p>
            <p className="mt-1 text-sm text-muted">
              <span className="text-white">Destinations:</span> {details.destinations}
            </p>
            {details.note && <p className="mt-3 text-sm text-muted">{details.note}</p>}
            <p className="mt-3 text-sm text-gold">{details.priceNote}</p>
          </div>

          <div>
            <h2 className="mb-6 font-serif text-2xl text-white">
              {inquiryOnly ? 'How it works' : 'Itinerary'}
            </h2>
            <div className="space-y-5">
              {details.itinerary.map((day) => (
                <div key={day.title} className="rounded-xl border border-white/10 bg-card p-5">
                  <h3 className="font-serif text-lg text-gold">{day.title}</h3>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
                    {day.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <h2 className="mb-4 font-serif text-2xl text-white">Inclusions</h2>
              <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
                {details.inclusions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-4 font-serif text-2xl text-white">Exclusions</h2>
              <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
                {details.exclusions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {details.hotels.length > 0 && (
            <div>
              <h2 className="mb-4 font-serif text-2xl text-white">Hotels</h2>
              <div className="overflow-hidden rounded-xl border border-white/10">
                <table className="w-full text-left text-sm">
                  <thead className="bg-cardAlt text-gold">
                    <tr>
                      <th className="px-4 py-3 font-medium">Place</th>
                      <th className="px-4 py-3 font-medium">Stay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {details.hotels.map((hotel) => (
                      <tr key={hotel.place} className="border-t border-white/10 text-muted">
                        <td className="px-4 py-3 text-white">{hotel.place}</td>
                        <td className="px-4 py-3">{hotel.stay}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {details.termsAndConditions.length > 0 && (
            <div>
              <h2 className="mb-4 font-serif text-2xl text-white">Terms &amp; Conditions (Heli Services)</h2>
              <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
                {details.termsAndConditions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap gap-4">
            {inquiryOnly ? (
              <Button to={contactHref}>Contact FlyKuber</Button>
            ) : (
              <Button to={`/book?package=${pkg.id}`}>Book now</Button>
            )}
            <Link to="/packages" className="text-sm text-muted hover:text-gold">
              ← All packages
            </Link>
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-3xl px-4 py-14 lg:px-8">
          <p className="text-muted">{pkg.description}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button to={`/book?package=${pkg.id}`}>Book now</Button>
            <Link to="/packages" className="text-sm text-muted hover:text-gold">
              ← All packages
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}

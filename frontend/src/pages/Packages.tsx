import { useEffect, useState } from 'react'
import { getPackages } from '../api/packages'
import type { Package } from '../types'
import HeroBanner from '../components/HeroBanner'
import PackageCard from '../components/PackageCard'

export default function Packages() {
  const [packages, setPackages] = useState<Package[]>([])

  useEffect(() => {
    void getPackages().then(setPackages).catch(() => setPackages([]))
  }, [])

  return (
    <div>
      <HeroBanner label="Packages" title="Sacred Journeys" subtitle="Choose from our curated helicopter pilgrimage packages." />
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      </section>
    </div>
  )
}

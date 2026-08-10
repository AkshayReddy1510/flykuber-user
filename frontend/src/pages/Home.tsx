import { useEffect, useState } from 'react'
import { getPackages } from '../api/packages'
import type { Package } from '../types'
import Button from '../components/Button'
import PackageCard from '../components/PackageCard'

const HERO_IMAGES = [
  '/images/hero/2218.JPG',
  '/images/hero/DSC_0234.JPG',
  '/images/hero/DSC_0235.JPG',
  '/images/hero/DSC_0565.JPG',
  '/images/hero/IMG_9436.jpeg',
  '/images/hero/IMG_9458.jpeg',
  '/images/hero/IMG_9513.jpeg',
  '/images/hero/IMG_9574.jpeg',
  '/images/hero/IMG_0464.JPG',
]

export default function Home() {
  const [packages, setPackages] = useState<Package[]>([])
  const [heroIndex, setHeroIndex] = useState(0)

  useEffect(() => {
    void getPackages(true).then(setPackages).catch(() => setPackages([]))
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_IMAGES.length)
    }, 5000)
    return () => window.clearInterval(id)
  }, [])

  const features = [
    { title: 'Luxury Fleet', desc: 'Premium helicopters with panoramic views of the Himalayas.' },
    { title: 'Sacred Routes', desc: 'Curated pilgrimage circuits to India\'s holiest shrines.' },
    { title: 'Expert Pilots', desc: 'Experienced aviators with thousands of mountain hours.' },
    { title: 'VIP Service', desc: 'Concierge support from booking to touchdown.' },
  ]

  return (
    <div>
      <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden">
        {HERO_IMAGES.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden={i !== heroIndex}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              i === heroIndex ? 'opacity-50' : 'opacity-0'
            }`}
          />
        ))}
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold">Luxury Pilgrimage</p>
          <h1 className="font-serif text-5xl text-white md:text-6xl">Soar to Sacred Heights</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
            Experience India&apos;s most revered pilgrimage destinations from the sky with Fly Kuber.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button to="/packages">Explore Packages</Button>
            <Button to="/packages" variant="secondary">Book Now</Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <h2 className="mb-10 text-center font-serif text-3xl text-white">Why Fly Kuber</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} className="rounded-xl border border-white/10 bg-card p-6">
              <h3 className="font-serif text-xl text-gold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-card py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <h2 className="mb-10 text-center font-serif text-3xl text-white">Featured Packages</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-gold">Aviation Partners</p>
        <h2 className="mb-10 text-center font-serif text-3xl text-white">Trusted aviation partners</h2>
        <div className="overflow-hidden rounded-2xl bg-white p-6 md:p-8">
          <div className="mx-auto flex max-w-lg items-center justify-center gap-5">
            <img
              src="/images/partners/kuber-aviation.png"
              alt="Kuber Aviation"
              className="h-28 w-auto object-contain md:h-36"
            />
            <p className="font-serif text-xl text-card md:text-2xl">Kuber Aviation</p>
          </div>
        </div>
      </section>
    </div>
  )
}

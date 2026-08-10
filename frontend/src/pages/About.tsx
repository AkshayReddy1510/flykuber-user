import HeroBanner from '../components/HeroBanner'

export default function About() {

  const stats = [
    { value: '3+', label: 'Destinations' },
    { value: '4', label: 'Regions' },
    { value: '10+', label: 'Partners' },
    { value: '1000+', label: 'Devotees Served' },
  ]

  const cards = [
    { title: 'Safety First', desc: 'Rigorous maintenance and certified mountain operations.' },
    { title: 'Spiritual Focus', desc: 'Itineraries designed around sacred traditions and timings.' },
    { title: 'Premium Comfort', desc: 'Luxury cabins, personalized service, and seamless logistics.' },
  ]

  return (
    <div>
      <HeroBanner label="About Us" title="Elevating Pilgrimage" subtitle="Luxury helicopter journeys to India's holiest shrines." />
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-gold/30 bg-card p-6 text-center">
              <p className="font-serif text-3xl text-gold">{s.value}</p>
              <p className="mt-2 text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-card py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <h2 className="mb-8 text-center font-serif text-3xl">Our aviation network</h2>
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
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {cards.map((c) => (
            <div key={c.title} className="rounded-xl border border-white/10 bg-cardAlt p-6">
              <h3 className="font-serif text-xl text-gold">{c.title}</h3>
              <p className="mt-3 text-sm text-muted">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

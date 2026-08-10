interface HeroBannerProps {
  label?: string
  title: string
  subtitle?: string
}

export default function HeroBanner({ label, title, subtitle }: HeroBannerProps) {
  return (
    <section className="border-b border-white/10 bg-gradient-to-b from-card to-bg px-4 py-16 text-center lg:px-8">
      <div className="mx-auto max-w-3xl">
        {label && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{label}</p>}
        <h1 className="font-serif text-4xl text-white md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 text-muted">{subtitle}</p>}
      </div>
    </section>
  )
}

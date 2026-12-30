import { Link } from 'react-router-dom'
import Reveal from '../Reveal'
import { extractDynamicPrices } from '../../utility/displayPricing'

function StayEditorialRow({ stay, index }) {
  const prices = extractDynamicPrices(stay)
  const inclusions = (stay.package?.inclusions || stay.inclusions || []).filter(Boolean).slice(0, 4)
  const reverse = index % 2 === 1
  const accommodation = String(stay.package?.accommodation || stay.accommodation || '').trim()

  return (
    <Reveal delay={Math.min(index, 3) * 0.06}>
      <article className="home-stay-row">
        <div className={`grid items-center gap-8 lg:grid-cols-12 lg:gap-12 ${reverse ? 'lg:[&>.home-stay-photo]:order-2' : ''}`}>
          <div className="home-stay-photo lg:col-span-7">
            <Link to={`/stays/${stay.id}`} className="group block overflow-hidden bg-[#dfd7c8]">
              {stay.image ? (
                <img
                  src={stay.image}
                  alt={stay.name}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
                />
              ) : (
                <div className="aspect-[16/10] w-full bg-[#d8d1c4]" aria-hidden="true" />
              )}
            </Link>
          </div>

          <div className="min-w-0 lg:col-span-5">
            {stay.tag && <p className="home-eyebrow">{stay.tag}</p>}
            <h3 className={`${stay.tag ? 'mt-2.5' : ''} font-display text-2xl font-medium leading-tight text-[#1F2421] sm:text-3xl`}>
              <Link to={`/stays/${stay.id}`} className="transition-colors hover:text-[#14251D]">
                {stay.name}
              </Link>
            </h3>

            {stay.description && (
              <p className="mt-3.5 text-sm leading-7 text-[#4c5851] sm:text-[15px]">
                {stay.description}
              </p>
            )}

            {prices.length > 0 && (
              <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-y border-[#1F2421]/12 py-4">
                {prices.map((entry, idx) => (
                  <div key={entry.key} className={`flex items-baseline gap-2 ${idx > 0 ? 'sm:border-l sm:border-[#1F2421]/12 sm:pl-6' : ''}`}>
                    <span className="font-display text-2xl font-semibold tabular-nums text-[#14251D]">
                      {entry.formatted}
                    </span>
                    {entry.label && (
                      <span className="text-xs font-medium text-[#56615B]">{entry.label}</span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {(accommodation || inclusions.length > 0) && (
              <ul className="mt-5 grid gap-2 text-xs leading-5 text-[#38443d] sm:grid-cols-2 sm:text-[13px]">
                {inclusions.map(item => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-[#F5A900]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link to={`/plan-your-visit?stay=${stay.id}`} className="home-cta-dark">
                <span>Book This Stay</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link to={`/stays/${stay.id}`} className="home-text-link">
                View Package Details
              </Link>
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  )
}

export default function HomeStaysSection({ stays = [], loading = false, error = '' }) {
  return (
    <section className="bg-[#F3ECE0] py-20 md:py-28" aria-labelledby="stays-heading">
      <div className="page-width">
        <Reveal className="flex flex-col justify-between gap-6 border-b border-[#1F2421]/12 pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="home-eyebrow">Accommodations</p>
            <h2 id="stays-heading" className="home-section-title mt-3">
              Find Your Perfect Stay
            </h2>
          </div>
          <Link to="/stays" className="home-text-link">
            Explore all stay options <span aria-hidden="true">→</span>
          </Link>
        </Reveal>

        <div className="mt-12 space-y-16 md:mt-16 md:space-y-24">
          {loading && (
            <div className="grid gap-10 lg:grid-cols-12" aria-busy="true">
              <div className="aspect-[16/10] bg-[#e5dccd] lg:col-span-7" />
              <div className="space-y-4 self-center lg:col-span-5">
                <div className="h-8 w-2/3 bg-[#e5dccd]" />
                <div className="h-4 w-full bg-[#e5dccd]" />
                <div className="h-4 w-5/6 bg-[#e5dccd]" />
              </div>
            </div>
          )}

          {error && <p role="status" className="text-sm text-[#4c5851]">{error}</p>}

          {!loading && !error && !stays.length && (
            <p className="text-sm text-[#4c5851]">Stay options will appear here shortly.</p>
          )}

          {stays.map((stay, index) => (
            <StayEditorialRow key={stay.id} stay={stay} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}

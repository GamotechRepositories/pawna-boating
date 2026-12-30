import { Link } from 'react-router-dom'
import Reveal from '../Reveal'
import Icon from '../Icon'
import { bookingPhones } from '../../utility/content'

const travelDetails = [
  { label: 'From Lonavala', value: '~20 km · 35–40 min drive' },
  { label: 'From Pune', value: '~55 km · 1.5 hr drive' },
  { label: 'From Mumbai', value: '~115 km · 2.5–3 hr drive' },
  { label: 'Camp Timings', value: 'Check-in 4:00 pm · Check-out 11:00 am' },
]

const mapsDirectionsUrl =
  'https://www.google.com/maps/place/Pawna+boating+camping/@18.6832061,73.5281079,17z'
const mapsEmbedUrl =
  'https://www.google.com/maps?q=18.6832061,73.5281079&z=15&output=embed'

export default function HomeLocationSection() {
  return (
    <section className="bg-[#F3ECE0] py-20 md:py-28" aria-labelledby="location-heading">
      <div className="page-width">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <p className="home-eyebrow">Location &amp; Visit</p>
            <h2 id="location-heading" className="home-section-title mt-3">
              Your Escape Is Closer Than You Think
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#4c5851] sm:text-[15px]">
              Tucked along the serene riverside at Yelse Gaon near Pawna Dam, Lonavala—easily reachable by car or cab from Pune and Mumbai for an effortless weekend outdoors.
            </p>

            <address className="mt-6 flex items-start gap-3 border-t border-[#1F2421]/12 pt-6 text-sm not-italic leading-6 text-[#1F2421]">
              <Icon name="location" className="mt-1 size-4 shrink-0 text-[#14251D]" />
              <span>
                <strong>Pawna Boating &amp; Jungle River Camp</strong>
                <br />
                Pawna Dam, Pawna Riverside, Yelse Gaon, Lonavala, Maharashtra
              </span>
            </address>

            <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[#1F2421]/12 py-6 sm:grid-cols-2">
              {travelDetails.map(item => (
                <div key={item.label}>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56615B]">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#1F2421]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#56615B]">
                Direct Contact &amp; Enquiries
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {bookingPhones.map(number => (
                  <a
                    key={number}
                    href={`tel:+91${number}`}
                    className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold tabular-nums text-[#14251D] transition-colors hover:text-[#3A261A]"
                  >
                    <Icon name="phone" className="size-4 text-[#14251D]" />
                    {number}
                  </a>
                ))}
                <a
                  href="https://wa.me/919975212123"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[#14251D] underline decoration-[#14251D]/30 underline-offset-4 hover:decoration-[#14251D]"
                >
                  <Icon name="chat" className="size-4" />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="home-cta-dark"
              >
                <span>Get Directions</span>
                <span aria-hidden="true">↗</span>
              </a>
              <Link to="/plan-your-visit" className="home-text-link">
                Plan Your Visit <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="overflow-hidden border border-[#1F2421]/12 bg-[#e5dccd]">
              <iframe
                title="Map showing Pawna Boating & Jungle River Camp at Yelse, Pawna Lake, Lonavala"
                src={mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[360px] w-full border-0 sm:h-[460px] lg:h-[520px]"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

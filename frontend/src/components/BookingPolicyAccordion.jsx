import { useRef, useState } from 'react'
import { bookingPhones } from '../utility/content'
import Icon from './Icon'

const defaultPolicies = [
  {
    id: 'booking-confirmation',
    title: 'Booking & online payment',
    icon: 'check',
    body: 'Online checkout collects the full package amount. Availability and final reservation confirmation are handled directly by the camp team once your booking is received.',
  },
  {
    id: 'cancellation-postponement',
    title: 'Cancellation & postponement policy',
    icon: 'shield',
    highlight: 'Key condition',
    body: 'For last-minute cancellations, the booking amount is non-refundable. However, you may postpone your stay within the next 3 months using the same booking amount by coordinating with the camp.',
  },
  {
    id: 'children-guests',
    title: 'Children & additional guests',
    icon: 'family',
    body: 'Children above 5 years of age are charged as per package rates. Please confirm total guest count and family requirements with the camp before arrival.',
  },
  {
    id: 'seasonal-rates',
    title: 'Weekend, holiday & special day pricing',
    icon: 'calendar',
    body: 'Tariffs may vary on weekends, national holidays, long weekends and special event dates. Confirm holiday rates with the camp for peak-season bookings.',
  },
]

function normalizePolicies(input) {
  if (!Array.isArray(input) || !input.length) return defaultPolicies
  const normalized = input
    .map((entry, idx) => {
      if (typeof entry === 'string' && entry.trim()) {
        return { id: `policy-${idx}`, title: `Policy ${idx + 1}`, icon: 'shield', body: entry.trim() }
      }
      if (entry && typeof entry === 'object') {
        const title = String(entry.title ?? entry.heading ?? '').trim()
        const body = String(entry.body ?? entry.description ?? entry.text ?? '').trim()
        if (!title && !body) return null
        return {
          id: entry.id || `policy-${idx}`,
          title: title || `Policy ${idx + 1}`,
          icon: entry.icon || 'shield',
          highlight: entry.highlight ? String(entry.highlight) : '',
          body,
        }
      }
      return null
    })
    .filter(Boolean)
  return normalized.length ? normalized : defaultPolicies
}

export default function BookingPolicyAccordion({ stay, policies, phones = bookingPhones }) {
  const source = policies ?? stay?.policies ?? stay?.package?.policies
  const items = normalizePolicies(source)
  const hasHighlight = items.some(item => Boolean(item.highlight))
  const isInitiallyOpen = (item, idx) => (hasHighlight ? Boolean(item.highlight) : idx === 0)
  const listRef = useRef(null)
  const [allOpen, setAllOpen] = useState(() => items.length > 0 && items.every((item, idx) => isInitiallyOpen(item, idx)))

  function syncAllOpen() {
    const details = listRef.current?.querySelectorAll('details')
    if (!details?.length) return
    setAllOpen(Array.from(details).every(node => node.open))
  }

  function toggleAll() {
    const details = listRef.current?.querySelectorAll('details')
    if (!details?.length) return
    const nextOpen = !allOpen
    for (const node of details) node.open = nextOpen
    setAllOpen(nextOpen)
  }

  return (
    <section className="pkg-section" aria-labelledby="policy-heading">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)] lg:gap-16">
        <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="pkg-eyebrow">Good to know</p>
              <h2 id="policy-heading" className="pkg-section-title mt-3">
                Booking &amp; cancellation policy
              </h2>
            </div>
            {items.length > 1 && (
              <button
                type="button"
                aria-expanded={allOpen}
                onClick={toggleAll}
                className="pkg-toggle-all"
              >
                {allOpen ? 'Collapse all' : 'Expand all'}
              </button>
            )}
          </div>

          <div ref={listRef} className="pkg-accordion mt-7">
            {items.map((item, idx) => (
              <details
                key={item.id}
                open={isInitiallyOpen(item, idx)}
                onToggle={syncAllOpen}
                className={`pkg-accordion-item ${item.highlight ? 'is-highlighted' : ''}`}
              >
                <summary className="pkg-accordion-summary">
                  <span className="pkg-accordion-chevron" aria-hidden="true">
                    <Icon name="chevronDown" className="size-4" />
                  </span>
                  <Icon name={item.icon} className="size-[18px] shrink-0 text-[#2C6B6F]" />
                  <span className="pkg-accordion-title">{item.title}</span>
                  {item.highlight && <span className="pkg-policy-note">{item.highlight}</span>}
                </summary>
                <div className="pkg-accordion-body">
                  <p>{item.body}</p>
                </div>
              </details>
            ))}
          </div>
        </div>

        <aside className="pkg-concierge-panel min-w-0" aria-labelledby="concierge-heading">
          <p className="pkg-eyebrow">Direct assistance</p>
          <h3 id="concierge-heading" className="mt-3 font-display text-2xl leading-snug text-[#261910]">
            Bookings &amp; enquiries
          </h3>
          <p className="mt-3 text-sm leading-6 text-[#344339]">
            Have questions about availability, group bookings, or special requests? Speak directly with our camp team at Yelse, Pawna.
          </p>

          <div className="mt-6 divide-y divide-[#1c241e]/10 border-y border-[#1c241e]/10">
            {phones.map(number => (
              <div key={number} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <a className="pkg-contact-phone" href={`tel:+91${number}`}>
                  <Icon name="phone" className="size-4 text-[#087F5B]" />
                  <span className="tabular-nums">{number}</span>
                </a>
                <a
                  className="pkg-contact-whatsapp"
                  href={`https://wa.me/91${number}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="chat" className="size-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            ))}
          </div>

          <p className="mt-5 flex items-center gap-2 text-xs text-[#4b5950]">
            <Icon name="location" className="size-4 shrink-0 text-[#2C6B6F]" />
            <span>Yelse, Pawna · Open daily for overnight stays</span>
          </p>
        </aside>
      </div>
    </section>
  )
}

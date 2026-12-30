import { useState } from 'react'
import { Link } from 'react-router-dom'
import StayGallery from './StayGallery'
import Button from './Button'
import Icon from './Icon'
import { extractDynamicPrices } from '../utility/displayPricing'

export default function StayHero({ stay, images }) {
  const prices = extractDynamicPrices(stay)
  const [selectedKey, setSelectedKey] = useState(() => prices[0]?.key ?? null)
  const activePrice = prices.find(item => item.key === selectedKey) || prices[0] || null
  const canSelectRate = prices.length > 1
  const accommodation = String(stay?.package?.accommodation || stay?.accommodation || '').trim()
  const description = String(stay?.description || '').trim()
  const tag = String(stay?.tag || '').trim()

  const bookingParams = new URLSearchParams()
  if (stay?.id) bookingParams.set('stay', stay.id)
  if (activePrice?.label && ['per person', 'per couple'].includes(activePrice.label)) {
    bookingParams.set('unit', activePrice.label)
  }
  const bookingHref = `/plan-your-visit${bookingParams.toString() ? `?${bookingParams.toString()}` : ''}`

  return (
    <header className="pkg-hero">
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link to="/stays" className="pkg-back-link">
          <Icon name="chevronLeft" className="size-4" />
          <span>All stays</span>
        </Link>
        {tag && <p className="pkg-kicker text-right">{tag}</p>}
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] lg:gap-14">
        <StayGallery key={stay.id} name={stay.name} images={images} />

        <div className="min-w-0 lg:pt-2">
          <h1 className="pkg-display-title">{stay.name}</h1>

          {description && (
            <p className="mt-4 max-w-[50ch] text-[15px] leading-[1.75] text-[#2c3830]">
              {description}
            </p>
          )}

          {prices.length > 0 && (
            <div className="pkg-inline-pricing mt-7" role={canSelectRate ? 'group' : undefined} aria-label={canSelectRate ? 'Select a pricing option for booking' : 'Pricing'}>
              {prices.map((entry, idx) => {
                const isSelected = activePrice?.key === entry.key
                const content = (
                  <>
                    <span className="pkg-price-amount">{entry.formatted}</span>
                    {entry.label && <span className="pkg-price-label">{entry.label}</span>}
                  </>
                )
                return (
                  <div key={entry.key} className={`pkg-price-slot ${idx > 0 ? 'has-divider' : ''}`}>
                    {canSelectRate ? (
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedKey(entry.key)}
                        className={`pkg-price-choice ${isSelected ? 'is-selected' : ''}`}
                      >
                        {content}
                      </button>
                    ) : (
                      <div className="pkg-price-static">{content}</div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          <dl className="pkg-meta-grid mt-7">
            {accommodation && (
              <div className="pkg-meta-item col-span-2">
                <dt>Accommodation</dt>
                <dd>{accommodation}</dd>
              </div>
            )}
            <div className="pkg-meta-item">
              <dt><Icon name="login" className="size-3.5 text-[#2C6B6F]" />Check-in</dt>
              <dd>4:00 pm onwards</dd>
            </div>
            <div className="pkg-meta-item">
              <dt><Icon name="logout" className="size-3.5 text-[#2C6B6F]" />Check-out</dt>
              <dd>11:00 am</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button href={bookingHref} className="w-full bg-[#F8C454]! px-7 text-[#1c241e]! hover:bg-[#edb63e]! sm:w-auto">
              Plan this stay
            </Button>
            {canSelectRate && activePrice?.label && (
              <p className="text-xs text-[#4b5950]">
                Selected rate: <strong className="font-semibold text-[#1c241e]">{activePrice.formatted} {activePrice.label}</strong>
              </p>
            )}
          </div>

          <p className="mt-4 max-w-[48ch] text-xs leading-5 text-[#56645a]">
            Rates may vary on weekends, national holidays and special days. Children above 5 years are charged.
          </p>
        </div>
      </div>
    </header>
  )
}

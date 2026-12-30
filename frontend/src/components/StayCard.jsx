import { useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from './Reveal'
import { extractDynamicPrices } from '../utility/displayPricing'

export default function StayCard({ stay, index = 0, title, carousel = false, loading = false }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const Wrapper = carousel ? 'div' : Reveal
  const wrapperProps = carousel ? {} : { className: 'h-full', delay: Math.min(index, 3) * 0.14 }

  if (loading || !stay) {
    return (
      <Wrapper {...wrapperProps}>
        <article aria-busy="true" className={`stay-glass-card ${carousel ? 'h-auto' : 'h-full'}`}>
          <div className="stay-glass-stage">
            <div className="stay-glass-panel" aria-hidden="true">
              <div className="stay-glass-skeleton-line h-5 w-2/3" />
              <div className="stay-glass-skeleton-line mt-2 h-3 w-5/6" />
              <div className="stay-glass-prices" data-count="2">
                <div className="stay-glass-price">
                  <div className="stay-glass-skeleton-line h-4 w-16" />
                  <div className="stay-glass-skeleton-line mt-1 h-2.5 w-14" />
                </div>
                <div className="stay-glass-price">
                  <div className="stay-glass-skeleton-line h-4 w-16" />
                  <div className="stay-glass-skeleton-line mt-1 h-2.5 w-14" />
                </div>
              </div>
            </div>
          </div>
        </article>
      </Wrapper>
    )
  }

  const heading = String(title ?? stay.name ?? '').trim()
  const description = String(stay.description ?? '').trim()
  const imageSrc = stay.image || stay.image_url || ''
  const showImage = Boolean(imageSrc) && failedSrc !== imageSrc
  const prices = extractDynamicPrices(stay)

  const content = (
    <div className="stay-glass-stage">
      {showImage && (
        <img
          src={imageSrc}
          alt={stay.name || heading}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(imageSrc)}
          className="stay-glass-image"
        />
      )}
      <div className="stay-glass-scrim" aria-hidden="true" />
      <div className="stay-glass-panel">
        {heading && <h3 className="stay-glass-title">{heading}</h3>}
        {description && <p className="stay-glass-description">{description}</p>}
        {prices.length > 0 && (
          <div className="stay-glass-prices" data-count={String(prices.length)}>
            {prices.map(entry => (
              <div key={entry.key} className="stay-glass-price">
                <span className="stay-glass-amount">{entry.formatted}</span>
                {entry.label && <span className="stay-glass-unit">{entry.label}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <Wrapper {...wrapperProps}>
      <article className={`stay-glass-card ${carousel ? 'h-auto' : 'h-full'}`}>
        {stay.id ? (
          <Link to={`/stays/${stay.id}`} className="stay-glass-link">
            {content}
          </Link>
        ) : (
          content
        )}
      </article>
    </Wrapper>
  )
}

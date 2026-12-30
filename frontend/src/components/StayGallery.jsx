import { useId, useState } from 'react'
import Icon from './Icon'

export default function StayGallery({ images = [], name = '' }) {
  const validImages = images.filter(Boolean)
  const [index, setIndex] = useState(0)
  const [failedSrcs, setFailedSrcs] = useState(() => new Set())
  const imageId = useId()
  const safeIndex = validImages.length ? Math.min(index, validImages.length - 1) : 0
  const activeSrc = validImages[safeIndex] || ''
  const hasMultipleImages = validImages.length > 1
  const showActive = Boolean(activeSrc) && !failedSrcs.has(activeSrc)

  function step(delta) {
    if (!hasMultipleImages) return
    setIndex(current => (current + delta + validImages.length) % validImages.length)
  }

  function markFailed(src) {
    setFailedSrcs(previous => {
      if (previous.has(src)) return previous
      const next = new Set(previous)
      next.add(src)
      return next
    })
  }

  return (
    <div className="min-w-0" role="region" aria-label={name ? `${name} photo gallery` : 'Stay photo gallery'}>
      <div className="pkg-gallery-frame">
        {showActive ? (
          <img
            id={imageId}
            key={activeSrc}
            src={activeSrc}
            alt={name ? `${name}${hasMultipleImages ? ` — photo ${safeIndex + 1} of ${validImages.length}` : ''}` : ''}
            decoding="async"
            onError={() => markFailed(activeSrc)}
            className="pkg-gallery-image"
          />
        ) : (
          <div id={imageId} className="pkg-gallery-fallback" aria-hidden="true" />
        )}

        {hasMultipleImages && (
          <div className="pkg-gallery-controls">
            <p aria-live="polite" aria-atomic="true" className="pkg-gallery-counter">
              {safeIndex + 1} / {validImages.length}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous photo"
                aria-controls={imageId}
                onClick={() => step(-1)}
                className="pkg-gallery-nav"
              >
                <Icon name="chevronLeft" className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                aria-controls={imageId}
                onClick={() => step(1)}
                className="pkg-gallery-nav"
              >
                <Icon name="chevronRight" className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {hasMultipleImages && (
        <div className="mt-3 grid grid-cols-4 gap-2.5 sm:gap-3" role="group" aria-label="Choose a stay photo">
          {validImages.map((src, photoIndex) => (
            <button
              key={src}
              type="button"
              aria-label={`Show ${name || 'stay'} photo ${photoIndex + 1}`}
              aria-controls={imageId}
              aria-pressed={safeIndex === photoIndex}
              onClick={() => setIndex(photoIndex)}
              className={`pkg-gallery-thumb ${safeIndex === photoIndex ? 'is-active' : ''}`}
            >
              {!failedSrcs.has(src) ? (
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  onError={() => markFailed(src)}
                  className="size-full object-cover"
                />
              ) : (
                <span className="block size-full bg-[#d6ddd8]" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

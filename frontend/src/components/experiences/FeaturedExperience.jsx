import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import Icon from '../Icon'
import { formatVideoDuration } from '../../utility/experienceMedia'

export default function FeaturedExperience({
  item,
  isPlaying = false,
  onStartPreview,
  onStopPreview,
  onOpenModal,
}) {
  const reducedMotion = useReducedMotion()
  const sectionRef = useRef(null)
  const videoRef = useRef(null)
  const [duration, setDuration] = useState(null)

  const featuredId = item ? `featured-${item.id}` : ''
  const previewSrc = item?.featuredVideoSrc || item?.videoSrc

  useEffect(() => {
    const node = sectionRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          if (videoRef.current && !videoRef.current.paused) videoRef.current.pause()
          if (isPlaying) onStopPreview?.(featuredId)
        }
      },
      { threshold: 0.05 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [featuredId, isPlaying, onStopPreview])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (isPlaying && !reducedMotion) {
      video.play().catch(() => {})
    } else if (!video.paused) {
      video.pause()
    }
  }, [isPlaying, reducedMotion])

  if (!item) return null

  const formattedDuration = formatVideoDuration(duration ?? item.fallbackDuration)

  function handlePointerEnter(event) {
    if (event.pointerType === 'mouse' && !reducedMotion) {
      onStartPreview?.(featuredId)
    }
  }

  function handlePointerLeave(event) {
    if (event.pointerType === 'mouse' && isPlaying) {
      onStopPreview?.(featuredId)
    }
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="featured-exp-heading"
      className="exp-featured overflow-hidden bg-[#14251D] text-[#FAF9F5]"
    >
      <div className="grid lg:grid-cols-12">
        <div
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          className="exp-featured-media group relative lg:col-span-7"
        >
          <video
            ref={videoRef}
            key={previewSrc}
            src={previewSrc}
            poster={item.poster}
            width="1280"
            height="800"
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            onLoadedMetadata={event => {
              if (Number.isFinite(event.currentTarget.duration)) {
                setDuration(event.currentTarget.duration)
              }
            }}
            className="exp-featured-video"
          />

          <div className="exp-featured-scrim" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onOpenModal?.(item)}
            aria-label={`Play full-screen featured video: ${item.name}`}
            className="exp-featured-play"
          >
            <span className="exp-featured-play-circle">
              <Icon name="play" className="size-5 translate-x-0.5" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F5]">
              {isPlaying ? 'Watch with sound' : 'Play film'}
            </span>
          </button>

          {formattedDuration && (
            <span className="exp-video-duration absolute right-4 top-4">
              {formattedDuration}
            </span>
          )}
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5 lg:p-12">
          <div>
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5A900]">
              <span>Featured Experience</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#FAF9F5]/75">{item.categoryLabel}</span>
            </p>

            <h2 id="featured-exp-heading" className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-tight text-[#FAF9F5] sm:text-4xl">
              {item.name} at Pawna Lake
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#FAF9F5]/78 sm:text-[15px]">
              {item.description} Hover to preview or open full screen to experience the calm water, hills and atmosphere in motion.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-white/12 pt-6">
            <button
              type="button"
              onClick={() => onOpenModal?.(item)}
              className="home-cta-gold"
            >
              <Icon name="play" className="size-3.5" />
              <span>Watch Video</span>
            </button>
            <Link to="/plan-your-visit" className="exp-featured-link">
              <span>Explore Experience</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import Icon from '../Icon'
import { formatVideoDuration } from '../../utility/experienceMedia'

export default function ExperienceVideoCard({
  item,
  isPlaying = false,
  onStartPreview,
  onStopPreview,
  onOpenModal,
}) {
  const reducedMotion = useReducedMotion()
  const cardRef = useRef(null)
  const videoRef = useRef(null)
  const [inView, setInView] = useState(false)
  const [duration, setDuration] = useState(null)

  useEffect(() => {
    const node = cardRef.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      return undefined
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
        } else {
          if (videoRef.current && !videoRef.current.paused) {
            videoRef.current.pause()
          }
          if (isPlaying) onStopPreview?.(item.id)
        }
      },
      { rootMargin: '180px 0px', threshold: 0.05 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [isPlaying, item.id, onStopPreview])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (isPlaying && !reducedMotion) {
      if (video.preload === 'none') video.preload = 'metadata'
      const promise = video.play()
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {})
      }
    } else if (!video.paused) {
      video.pause()
    }
  }, [isPlaying, reducedMotion])

  const formattedDuration = formatVideoDuration(duration ?? item.fallbackDuration)

  function handlePointerEnter(event) {
    if (event.pointerType === 'mouse' && !reducedMotion) {
      onStartPreview?.(item.id)
    }
  }

  function handlePointerLeave(event) {
    if (event.pointerType === 'mouse' && isPlaying) {
      onStopPreview?.(item.id)
    }
  }

  function handleMobilePlayToggle(event) {
    event.stopPropagation()
    if (isPlaying) {
      onStopPreview?.(item.id)
    } else {
      onStartPreview?.(item.id)
    }
  }

  return (
    <article
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`exp-video-card group ${isPlaying ? 'is-playing' : ''}`}
    >
      <div className="exp-video-stage">
        <video
          ref={videoRef}
          src={inView || isPlaying ? item.videoSrc : undefined}
          poster={item.poster}
          width="720"
          height="900"
          loading="lazy"
          muted
          loop
          playsInline
          preload={inView || isPlaying ? 'metadata' : 'none'}
          aria-hidden="true"
          onLoadedMetadata={event => {
            if (Number.isFinite(event.currentTarget.duration)) {
              setDuration(event.currentTarget.duration)
            }
          }}
          className="exp-video-media"
        />

        <div className="exp-video-scrim" aria-hidden="true" />

        <div className="exp-video-top">
          <span className="exp-video-category">{item.categoryLabel}</span>
          {formattedDuration && (
            <span className="exp-video-duration" aria-label={`Duration ${formattedDuration}`}>
              {formattedDuration}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenModal?.(item)}
          aria-label={`Watch ${item.name} experience video`}
          className="exp-video-open-btn"
        >
          <span className="sr-only">Open full-screen video for {item.name}</span>
        </button>

        <div className="exp-video-bottom">
          <div className="min-w-0 flex-1">
            <h3 className="exp-video-title">{item.name}</h3>
            <p className="exp-video-desc">{item.description}</p>
          </div>

          <button
            type="button"
            onClick={handleMobilePlayToggle}
            aria-label={isPlaying ? `Pause ${item.name} preview` : `Play ${item.name} preview`}
            aria-pressed={isPlaying}
            className="exp-video-play-indicator"
          >
            {isPlaying ? (
              <span className="exp-playing-bars" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            ) : (
              <Icon name="play" className="size-3.5 translate-x-px" />
            )}
          </button>
        </div>
      </div>
    </article>
  )
}

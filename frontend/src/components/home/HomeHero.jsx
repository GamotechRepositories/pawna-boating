import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import Icon from '../Icon'
import heroLakeImage from '../../assets/tents-comp.webp'
import heroBoatingVideo from '../../assets/editorial/hero-pawna-boating.mp4'
import fallbackVideo from '../../assets/promotional.mp4'

const heroHighlights = [
  { label: 'Boating Adventures', icon: 'boat' },
  { label: 'Riverside Camping', icon: 'campTent' },
  { label: 'Bonfire Evenings', icon: 'flame' },
  { label: 'Scenic Views', icon: 'compass' },
]

export default function HomeHero({ featuredVideo }) {
  const reducedMotion = useReducedMotion()
  const dialogRef = useRef(null)
  const videoRef = useRef(null)
  const bgVideoRef = useRef(null)
  const [bgReady, setBgReady] = useState(false)
  const videoSrc = featuredVideo?.src || fallbackVideo
  const videoPoster = featuredVideo?.poster || undefined

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const handleClose = () => {
      if (videoRef.current) {
        videoRef.current.pause()
        videoRef.current.currentTime = 0
      }
      if (!reducedMotion) bgVideoRef.current?.play().catch(() => {})
      dialog.returnValue = ''
    }
    dialog.addEventListener('close', handleClose)

    // Light-dismiss fallback for browsers without native closedby="any" (e.g., Safari)
    let pressedOutside = false
    const isOutside = event => {
      const rect = dialog.getBoundingClientRect()
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
    }
    const onPointerDown = event => { pressedOutside = isOutside(event) }
    const onPointerUp = event => { if (pressedOutside && isOutside(event)) dialog.close() }
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', onPointerDown)
      dialog.addEventListener('pointerup', onPointerUp)
    }

    return () => {
      dialog.removeEventListener('close', handleClose)
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [reducedMotion])

  function openFilm() {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    bgVideoRef.current?.pause()
    dialog.showModal()
    videoRef.current?.play().catch(() => {})
  }

  return (
    <section className="home-hero relative isolate flex min-h-[92svh] flex-col justify-between overflow-hidden bg-[#14251D] text-[#FBF8F1]">
      <img
        src={heroLakeImage}
        alt="Lakeside tents, moored boats, Sahyadri hills, and warm sunset reflections over Pawna Lake"
        fetchPriority="high"
        className="absolute inset-0 -z-30 size-full object-cover object-center"
      />
      {!reducedMotion && (
        <video
          ref={bgVideoRef}
          src={heroBoatingVideo}
          poster={heroLakeImage}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onCanPlay={() => setBgReady(true)}
          className={`pointer-events-none absolute inset-0 -z-20 size-full object-cover object-[50%_52%] transition-opacity duration-700 ${bgReady ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      <div className="home-hero-scrim absolute inset-0 -z-10" aria-hidden="true" />

      <div className="page-width flex flex-1 flex-col justify-center pb-14 pt-32 sm:pt-36 md:pb-20 md:pt-40">
        <div className="max-w-2xl">
          <p className="home-hero-location">
            <span className="home-gold-rule" aria-hidden="true" />
            <span>PAWNA LAKE, LONAVALA</span>
          </p>

          <h1 className="home-hero-title mt-5">
            Boating, Camping
            <br />
            &amp; Nature Escapes
            <br />
            <em className="font-normal italic text-[#F5A900]">at Pawna</em>
          </h1>

          <p className="mt-6 max-w-lg text-[15px] leading-7 text-[#FBF8F1]/86 sm:text-base sm:leading-8">
            Serene lake views, thrilling boating, riverside camping, and a perfect getaway into nature.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/plan-your-visit" className="home-cta-gold">
              <span>Book Your Experience</span>
              <span aria-hidden="true">→</span>
            </Link>

            <button type="button" onClick={openFilm} className="home-cta-outline">
              <span className="inline-flex size-7 items-center justify-center rounded-full border border-white/40">
                <Icon name="play" className="size-3.5 translate-x-px" />
              </span>
              <span>Watch Experience</span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 bg-[#14251D]/55 backdrop-blur-[2px]">
        <div className="page-width grid grid-cols-2 gap-x-6 gap-y-4 py-5 sm:grid-cols-4 sm:py-6">
          {heroHighlights.map(item => (
            <div key={item.label} className="flex items-center gap-3 text-xs font-medium tracking-wide text-[#FBF8F1]/90 sm:text-[13px]">
              <Icon name={item.icon} className="size-4 shrink-0 text-[#F5A900] sm:size-[18px]" />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="hero-film-title"
        className="home-modal-dialog home-film-dialog"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/12 px-5 py-3.5">
          <h1 id="hero-film-title" className="font-display text-lg font-medium text-[#FBF8F1]">
            {featuredVideo?.title || 'Experience Pawna Lake'}
          </h1>
          <form method="dialog">
            <button
              type="submit"
              autoFocus
              aria-label="Close video"
              className="inline-flex size-9 items-center justify-center rounded-sm border border-white/20 text-[#FBF8F1] transition-colors hover:border-[#F5A900] hover:text-[#F5A900]"
            >
              <Icon name="close" className="size-4" />
            </button>
          </form>
        </div>
        <div className="bg-black">
          <video
            ref={videoRef}
            src={videoSrc}
            poster={videoPoster}
            controls
            playsInline
            preload="none"
            className="mx-auto max-h-[75svh] w-full object-contain"
          />
        </div>
      </dialog>
    </section>
  )
}

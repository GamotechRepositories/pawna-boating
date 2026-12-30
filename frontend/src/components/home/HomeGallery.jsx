import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal'
import Icon from '../Icon'
import riverViewPhoto from '../../assets/editorial/pawna-river-view.webp'
import hillsDuskPhoto from '../../assets/editorial/pawna-hills-dusk.webp'
import villaTwilightPhoto from '../../assets/Villa-comp.webp'
import containerSunsetPhoto from '../../assets/container-rooms-comp.webp'
import eveningMusicPhoto from '../../assets/editorial/pawna-music-evening.webp'
import groupEveningPhoto from '../../assets/editorial/pawna-group-evening.webp'

const galleryPhotos = [
  {
    id: 'lake-views',
    src: riverViewPhoto,
    category: 'Pawna Lake Views',
    caption: 'Calm riverside waters surrounded by forested banks at Yelse.',
    alt: 'Wide calm view of Pawna river lined with dense green trees under a clear sky',
    gridClass: 'md:col-span-7 md:row-span-2',
    aspectClass: 'aspect-[16/10] md:aspect-auto md:h-full',
  },
  {
    id: 'waterfront-villas',
    src: villaTwilightPhoto,
    category: 'Campsites & Villas',
    caption: 'A-frame waterfront villas glowing warmly against the twilight sky.',
    alt: 'Waterfront A-frame villa illuminated with warm lights at dusk at Pawna',
    gridClass: 'md:col-span-5 md:row-span-2',
    aspectClass: 'aspect-[4/3] md:aspect-auto md:h-full',
  },
  {
    id: 'evening-celebrations',
    src: eveningMusicPhoto,
    category: 'Bonfire & Music Evenings',
    caption: 'Warm evening lights, music and unhurried celebrations after dusk.',
    alt: 'Guests dancing and celebrating together under warm evening lights at Pawna camp',
    gridClass: 'md:col-span-4 md:row-span-2',
    aspectClass: 'aspect-[4/5] md:aspect-auto md:h-full',
  },
  {
    id: 'sunset-scenery',
    src: containerSunsetPhoto,
    category: 'Sunset Scenery',
    caption: 'Elevated container stays overlooking the hills as evening settles in.',
    alt: 'Container rooms framed by tall trees and Sahyadri hills during a golden sunset',
    gridClass: 'md:col-span-4',
    aspectClass: 'aspect-[4/3] md:aspect-auto md:h-full',
  },
  {
    id: 'group-gatherings',
    src: groupEveningPhoto,
    category: 'Group Experiences',
    caption: 'Friends gathered beneath the camp canopy for relaxed evening conversations.',
    alt: 'Group of friends enjoying evening conversation under the warm-lit canopy at Pawna',
    gridClass: 'md:col-span-4 md:row-span-2',
    aspectClass: 'aspect-[4/5] md:aspect-auto md:h-full',
  },
  {
    id: 'sahyadri-dusk',
    src: hillsDuskPhoto,
    category: 'Sahyadri Horizons',
    caption: 'Misty mountain silhouettes rising beyond the palms around Pawna Lake.',
    alt: 'Silhouetted Sahyadri mountain peaks above palm trees at dusk near Pawna Lake',
    gridClass: 'md:col-span-4',
    aspectClass: 'aspect-[16/10] md:aspect-auto md:h-full',
  },
]

export default function HomeGallery() {
  const dialogRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const onClose = () => {
      setIsOpen(false)
      dialog.returnValue = ''
    }
    const onKeyDown = event => {
      if (!dialog.open) return
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        setActiveIndex(current => (current + 1) % galleryPhotos.length)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setActiveIndex(current => (current - 1 + galleryPhotos.length) % galleryPhotos.length)
      }
    }

    dialog.addEventListener('close', onClose)
    dialog.addEventListener('keydown', onKeyDown)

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
      dialog.removeEventListener('close', onClose)
      dialog.removeEventListener('keydown', onKeyDown)
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  function openLightbox(index) {
    setActiveIndex(index)
    setIsOpen(true)
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }

  function step(delta) {
    setActiveIndex(current => (current + delta + galleryPhotos.length) % galleryPhotos.length)
  }

  const activePhoto = galleryPhotos[activeIndex]

  return (
    <section id="gallery" className="scroll-mt-20 bg-[#FBF8F1] py-20 md:py-28" aria-labelledby="gallery-heading">
      <div className="page-width">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="home-eyebrow">Gallery</p>
            <h2 id="gallery-heading" className="home-section-title mt-3">
              Moments Around Pawna Lake
            </h2>
          </div>
          <Link to="/video-gallery" className="home-text-link">
            Watch camp films <span aria-hidden="true">→</span>
          </Link>
        </Reveal>

        <div className="mt-12 grid gap-4 md:auto-rows-[160px] md:grid-cols-12 lg:auto-rows-[185px] lg:gap-5">
          {galleryPhotos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => openLightbox(idx)}
              aria-label={`Open full-screen photo: ${photo.category}`}
              className={`home-gallery-tile group ${photo.gridClass}`}
            >
              <div className={`relative w-full overflow-hidden bg-[#dfd8ca] ${photo.aspectClass}`}>
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]"
                />
                <div className="home-gallery-overlay" aria-hidden="true" />
                <span className="home-gallery-label">{photo.category}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="lightbox-title"
        className="home-modal-dialog home-lightbox-dialog"
      >
        {isOpen && activePhoto && (
          <div className="flex max-h-[92svh] flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/12 px-5 py-3.5">
              <div>
                <h1 id="lightbox-title" className="font-display text-lg font-medium text-[#FBF8F1]">
                  {activePhoto.category}
                </h1>
                <p className="text-xs tabular-nums text-[#FBF8F1]/60">
                  {activeIndex + 1} / {galleryPhotos.length}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous gallery photo"
                  className="inline-flex size-9 items-center justify-center rounded-sm border border-white/20 text-[#FBF8F1] transition-colors hover:border-[#F5A900] hover:text-[#F5A900]"
                >
                  <Icon name="chevronLeft" className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next gallery photo"
                  className="inline-flex size-9 items-center justify-center rounded-sm border border-white/20 text-[#FBF8F1] transition-colors hover:border-[#F5A900] hover:text-[#F5A900]"
                >
                  <Icon name="chevronRight" className="size-4" />
                </button>
                <form method="dialog">
                  <button
                    type="submit"
                    autoFocus
                    aria-label="Close gallery"
                    className="inline-flex size-9 items-center justify-center rounded-sm border border-white/20 text-[#FBF8F1] transition-colors hover:border-[#F5A900] hover:text-[#F5A900]"
                  >
                    <Icon name="close" className="size-4" />
                  </button>
                </form>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center bg-[#0d1913] p-4 sm:p-6">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[70svh] w-auto max-w-full object-contain"
              />
            </div>

            <p className="border-t border-white/12 px-5 py-3.5 text-center text-sm text-[#FBF8F1]/80">
              {activePhoto.caption}
            </p>
          </div>
        )}
      </dialog>
    </section>
  )
}

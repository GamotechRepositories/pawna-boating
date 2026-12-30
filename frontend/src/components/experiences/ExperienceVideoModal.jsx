import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../Icon'

export default function ExperienceVideoModal({ item, index = 0, total = 0, onClose, onStep }) {
  const dialogRef = useRef(null)
  const videoRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (item) {
      if (!dialog.open) dialog.showModal()
      const video = videoRef.current
      if (video) {
        video.currentTime = 0
        video.play().catch(() => {})
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [item])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      if (videoRef.current) {
        videoRef.current.pause()
        videoRef.current.currentTime = 0
      }
      dialog.returnValue = ''
      onClose?.()
    }

    const handleKeyDown = event => {
      if (!dialog.open || total <= 1) return
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        onStep?.(1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onStep?.(-1)
      }
    }

    dialog.addEventListener('close', handleClose)
    dialog.addEventListener('keydown', handleKeyDown)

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
      dialog.removeEventListener('keydown', handleKeyDown)
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [onClose, onStep, total])

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="exp-modal-title"
      className="home-modal-dialog exp-video-modal"
    >
      {item && (
        <div className="flex max-h-[92svh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-white/12 px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5A900]">
                {item.categoryLabel}
                {total > 1 ? ` · ${index + 1} / ${total}` : ''}
              </p>
              <h1 id="exp-modal-title" className="mt-1 truncate font-display text-xl font-medium text-[#FAF9F5] sm:text-2xl">
                {item.name}
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => onStep?.(-1)}
                    aria-label="Previous experience video"
                    className="inline-flex size-9 items-center justify-center rounded-sm border border-white/20 text-[#FAF9F5] transition-colors hover:border-[#F5A900] hover:text-[#F5A900]"
                  >
                    <Icon name="chevronLeft" className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStep?.(1)}
                    aria-label="Next experience video"
                    className="inline-flex size-9 items-center justify-center rounded-sm border border-white/20 text-[#FAF9F5] transition-colors hover:border-[#F5A900] hover:text-[#F5A900]"
                  >
                    <Icon name="chevronRight" className="size-4" />
                  </button>
                </>
              )}

              <form method="dialog">
                <button
                  type="submit"
                  autoFocus
                  aria-label="Close video viewer"
                  className="inline-flex size-9 items-center justify-center rounded-sm border border-white/20 text-[#FAF9F5] transition-colors hover:border-[#F5A900] hover:text-[#F5A900]"
                >
                  <Icon name="close" className="size-4" />
                </button>
              </form>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center bg-[#0b1510]">
            <video
              ref={videoRef}
              key={item.id}
              src={item.videoSrc}
              poster={item.poster}
              width="1280"
              height="720"
              controls
              playsInline
              autoPlay
              preload="auto"
              className="max-h-[66svh] w-full object-contain"
            />
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-white/12 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <p className="max-w-xl text-sm leading-6 text-[#FAF9F5]/80">
              {item.description}
            </p>
            <Link
              to="/plan-your-visit"
              onClick={() => dialogRef.current?.close()}
              className="home-cta-gold shrink-0 justify-center text-xs sm:text-[13px]"
            >
              <span>Plan Your Escape</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      )}
    </dialog>
  )
}

import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { activities } from '../utility/content'
import { useContent } from '../controllers/useContent'
import { buildExperienceCatalog, experienceCategories } from '../utility/experienceMedia'
import FeaturedExperience from '../components/experiences/FeaturedExperience'
import ExperienceVideoCard from '../components/experiences/ExperienceVideoCard'
import ExperienceVideoModal from '../components/experiences/ExperienceVideoModal'
import Reveal from '../components/Reveal'

function pickFeatured(items, filter) {
  if (!items.length) return null
  if (filter === 'Games') return items.find(item => item.name === 'Archery') || items[0]
  if (filter === 'Family') return items.find(item => item.name === 'Bonfire') || items[0]
  return items.find(item => item.name === 'Boating') || items[0]
}

export default function ExperiencesPage() {
  const { data: apiVideos } = useContent('video_gallery')
  const [filter, setFilter] = useState('All')
  const [playingId, setPlayingId] = useState(null)
  const [modalItemId, setModalItemId] = useState(null)

  const catalog = useMemo(() => buildExperienceCatalog(activities, apiVideos), [apiVideos])
  const visible = useMemo(
    () => catalog.filter(item => filter === 'All' || item.category === filter),
    [catalog, filter],
  )
  const featured = useMemo(() => pickFeatured(visible, filter), [visible, filter])

  const modalIndex = modalItemId ? visible.findIndex(item => item.id === modalItemId) : -1
  const modalItem = modalIndex >= 0 ? visible[modalIndex] : null

  const handleStartPreview = useCallback(id => {
    setPlayingId(id)
  }, [])

  const handleStopPreview = useCallback(id => {
    setPlayingId(current => (current === id ? null : current))
  }, [])

  const handleOpenModal = useCallback(item => {
    setPlayingId(null)
    setModalItemId(item.id)
  }, [])

  const handleCloseModal = useCallback(() => {
    setModalItemId(null)
  }, [])

  const handleStepModal = useCallback(delta => {
    setModalItemId(currentId => {
      const idx = visible.findIndex(item => item.id === currentId)
      if (idx < 0 || !visible.length) return null
      return visible[(idx + delta + visible.length) % visible.length].id
    })
  }, [visible])

  function changeFilter(nextFilter) {
    setFilter(nextFilter)
    setPlayingId(null)
    setModalItemId(null)
  }

  return (
    <div className="bg-[#FAF9F5] text-[#14251D]">
      <section className="page-width pb-20 pt-10 md:pb-28 md:pt-14">
        <header className="max-w-3xl">
          <p className="exp-page-eyebrow">
            <span className="home-gold-rule" aria-hidden="true" />
            <span>DISCOVER PAWNA</span>
          </p>
          <h1 className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-[#14251D] sm:text-5xl lg:text-[3.5rem]">
            Experiences Worth Escaping For.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-[#48554e] sm:text-base sm:leading-8">
            From adventures on the water to unforgettable evenings by the lake, discover the moments waiting for you at Pawna.
          </p>
        </header>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-y border-[#14251D]/12 py-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter experience videos by category">
            {experienceCategories.map(category => {
              const active = filter === category.id
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => changeFilter(category.id)}
                  className={`exp-filter-pill ${active ? 'is-active' : ''}`}
                >
                  {category.label}
                </button>
              )
            })}
          </div>

          <p className="text-xs font-medium tracking-wide text-[#56635c] tabular-nums">
            {visible.length} {visible.length === 1 ? 'experience' : 'experiences'} · hover to preview
          </p>
        </div>

        {featured && (
          <Reveal className="mt-10 md:mt-12">
            <FeaturedExperience
              item={featured}
              isPlaying={playingId === `featured-${featured.id}`}
              onStartPreview={handleStartPreview}
              onStopPreview={handleStopPreview}
              onOpenModal={handleOpenModal}
            />
          </Reveal>
        )}

        <div className="mt-12 md:mt-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="home-eyebrow">Video Gallery</p>
              <h2 className="mt-2 font-display text-2xl font-medium text-[#14251D] sm:text-3xl">
                {experienceCategories.find(c => c.id === filter)?.label || 'All Experiences'}
              </h2>
            </div>
            <Link to="/video-gallery" className="home-text-link">
              View camp films <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div
            key={filter}
            className="exp-gallery-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"
          >
            {visible.map(item => (
              <ExperienceVideoCard
                key={item.id}
                item={item}
                isPlaying={playingId === item.id}
                onStartPreview={handleStartPreview}
                onStopPreview={handleStopPreview}
                onOpenModal={handleOpenModal}
              />
            ))}
          </div>
        </div>

        <Reveal className="mt-16 md:mt-20">
          <div className="flex flex-col justify-between gap-6 border-t border-[#14251D]/14 bg-[#F3ECE0] p-7 sm:p-10 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="home-eyebrow">Before You Arrive</p>
              <h2 className="mt-2 font-display text-2xl font-medium text-[#14251D] sm:text-3xl">
                Ready for a day by the water?
              </h2>
              <p className="mt-2.5 text-sm leading-7 text-[#48554e]">
                Check activity timings, safety guidelines, and any seasonal availability with the camp team. Children require adult supervision around pools and water.
              </p>
            </div>
            <Link to="/plan-your-visit" className="home-cta-dark shrink-0 justify-center">
              <span>Plan Your Escape</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </section>

      <ExperienceVideoModal
        item={modalItem}
        index={modalIndex}
        total={visible.length}
        onClose={handleCloseModal}
        onStep={handleStepModal}
      />
    </div>
  )
}

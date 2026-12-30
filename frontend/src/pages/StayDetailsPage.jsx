import { useParams } from 'react-router-dom'
import villaOne from '../assets/villa-1.webp'
import villaTwo from '../assets/villa-02.webp'
import villaFour from '../assets/villa-04.webp'
import { useContent } from '../controllers/useContent'
import StayHero from '../components/StayHero'
import CampDetails from '../components/CampDetails'
import StayCard from '../components/StayCard'
import Reveal from '../components/Reveal'
import NotFoundPage from './NotFoundPage'

export default function StayDetailsPage() {
  const { data: stays, loading: staysLoading, error: staysError } = useContent('staying_experiences')
  const { stayId } = useParams()
  const stay = stays.find(item => item.id === stayId)

  if (staysLoading) {
    return (
      <div className="pkg-page">
        <section className="page-width pb-16 pt-6 md:pb-24" aria-busy="true">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] lg:gap-14">
            <div className="aspect-[5/4] w-full rounded-2xl bg-[#efe0ca]" />
            <div className="space-y-4 pt-2">
              <div className="h-10 w-3/4 rounded-lg bg-[#efe0ca]" />
              <div className="h-4 w-full rounded bg-[#efe0ca]" />
              <div className="h-4 w-5/6 rounded bg-[#efe0ca]" />
              <div className="mt-6 h-16 w-full rounded-lg bg-[#efe0ca]" />
            </div>
          </div>
        </section>
      </div>
    )
  }
  if (staysError) return <p role="status" className="page-width py-12">{staysError}</p>
  if (!stay) return <NotFoundPage />

  const images = stay.id === 'villa' ? [stay.image, villaOne, villaTwo, villaFour] : [stay.image]
  const otherStays = stays.filter(item => item.id !== stay.id)

  return (
    <div className="pkg-page">
      <section className="page-width pb-16 pt-6 md:pb-24 md:pt-10">
        <StayHero key={stay.id} stay={stay} images={images} />

        <CampDetails stay={stay} />

        {otherStays.length > 0 && (
          <Reveal delay={0.05}>
            <section className="pkg-section mt-16 md:mt-24" aria-labelledby="other-stays-heading">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="pkg-eyebrow">Continue exploring</p>
                  <h2 id="other-stays-heading" className="pkg-section-title mt-3">
                    Other stays at Pawna
                  </h2>
                </div>
              </div>
              <div className="mt-8 flex items-start gap-4 overflow-x-auto py-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>div]:min-w-0 [&>div]:flex-none [&>div]:basis-[calc((100%_-_1rem)/1.2)] [&>div]:snap-start sm:grid sm:grid-cols-2 sm:gap-8 sm:overflow-visible lg:grid-cols-3">
                {otherStays.map((item, index) => (
                  <StayCard
                    carousel
                    key={item.id}
                    stay={item}
                    index={index}
                    title={item.id === 'villa' ? 'Villa Stay' : item.name}
                  />
                ))}
              </div>
            </section>
          </Reveal>
        )}
      </section>
    </div>
  )
}

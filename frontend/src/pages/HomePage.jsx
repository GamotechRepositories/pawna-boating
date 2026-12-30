import { useContent } from '../controllers/useContent'
import HomeHero from '../components/home/HomeHero'
import HomeExperiences from '../components/home/HomeExperiences'
import HomeStaysSection from '../components/home/HomeStaysSection'
import HomeWhyPawna from '../components/home/HomeWhyPawna'
import HomeGallery from '../components/home/HomeGallery'
import HomeLocationSection from '../components/home/HomeLocationSection'
import HomeFinalCta from '../components/home/HomeFinalCta'

export default function HomePage() {
  const { data: stays, loading: staysLoading, error: staysError } = useContent('staying_experiences')
  const { data: videos } = useContent('video_gallery')

  return (
    <>
      <HomeHero featuredVideo={videos[0]} />
      <HomeExperiences />
      <HomeStaysSection stays={stays} loading={staysLoading} error={staysError} />
      <HomeWhyPawna />
      <HomeGallery />
      <HomeLocationSection />
      <HomeFinalCta />
    </>
  )
}

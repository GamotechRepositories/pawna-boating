import { Link } from 'react-router-dom'
import { CampFacilities } from '../components/CampDetails'
import ReviewsSection from '../components/ReviewsSection'
import VideoGallery from '../components/VideoGallery'

import Reveal from '../components/Reveal'
import { activities } from '../utility/content'
import { useContent } from '../controllers/useContent'
import Button from '../components/Button'
import Icon from '../components/Icon'
import StayCard from '../components/StayCard'
import HomeHighlights from '../components/HomeHighlights'
import HangingPhotoGallery from '../components/HangingPhotoGallery'
import adventureImage from '../assets/p1.webp'
import playImage from '../assets/play.webp'
import ImageCarousel from '../components/ImageCarousel'
import ScrollBoat from '../components/ScrollBoat'
import tentImage from '../assets/tent.webp'
import infoImage from '../assets/info.webp'
import info2Image from '../assets/info2.webp'
import locationImage from '../assets/location.webp'
import partyImage from '../assets/party.webp'
import homeImage from '../assets/home.webp'
export default function HomePage() {
  const { data: getawayVideos, loading: videosLoading, error: videosError } = useContent('video_gallery')
  const { data: stays, loading: staysLoading, error: staysError } = useContent('staying_experiences')
  return <><section className="relative isolate min-h-[650px] overflow-hidden bg-forest text-white sm:pb-16 lg:pb-24"><img src={homeImage} alt="Pawna restaurant and outdoor seating lit up at sunset" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover brightness-50" /><div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest/90 via-forest/55 to-forest/10" /><Reveal className="page-width pb-36 pt-44 md:pb-40 md:pt-52"><h1 className="max-w-3xl font-display text-4xl sm:text-6xl leading-[1.06] tracking-tight md:text-8xl">Leave the rush.<br />Find your <em className="font-normal text-secondary">wild.</em></h1><p className="mt-7 max-w-md text-sm sm:text-base leading-6 sm:leading-7 text-white/85">Wake up to nature. Drift into adventure.<br />Discover stays, river days, and little moments that bring everyone closer.</p><div className="mt-9 flex flex-wrap gap-4"><Button href="/stays">Find your kind of stay</Button><Link to="/experiences" className="inline-flex min-h-12 items-center gap-3 rounded-lg border border-white/50 px-4 sm:px-6 text-[13px] sm:text-sm font-medium hover:bg-white/10">Explore experiences <Icon name="arrow" /></Link></div><div className="mt-16 grid grid-cols-3 gap-3 text-center text-xs leading-5 text-white/85 sm:flex sm:flex-wrap sm:gap-8 sm:text-left sm:leading-normal"><span className="flex min-w-0 flex-col items-center gap-2 sm:flex-row"><Icon name="tent" className="size-6 shrink-0 sm:size-5" /><span>Four ways to stay</span></span><span className="flex min-w-0 flex-col items-center gap-2 sm:flex-row"><Icon name="boat" className="size-6 shrink-0 sm:size-5" /><span>River adventures</span></span><span className="flex min-w-0 flex-col items-center gap-2 sm:flex-row"><Icon name="sun" className="size-6 shrink-0 sm:size-5" /><span>Fun for every age</span></span></div></Reveal><span className="absolute bottom-20 right-8 hidden text-xs tracking-widest text-white/60 md:block">UNPLUG. EXPLORE. RECONNECT.</span></section><HomeHighlights /><section className="page-width pt-4 lg:pt-8"><div className="text-center"><h2 className="section-title"><span className="block">Pick Your</span><span className="block">Staying Experience</span></h2></div><div className="mt-6 sm:mt-14"><div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{staysLoading && <p role="status">Loading stays…</p>}{staysError && <p role="status">{staysError}</p>}{!staysLoading && !staysError && !stays.length && <p>No stays are currently available.</p>}{stays.map((stay,index) => <StayCard key={stay.id} stay={stay} index={index} title={stay.id === 'villa' ? 'Villa Stay' : stay.name} />)}</div></div></section><section className="bg-[#0B59BE] pb-12 text-white md:pb-16"><ScrollBoat /><div className="mx-auto flex w-full max-w-7xl flex-col gap-10 md:min-h-[560px] md:flex-row md:items-start md:justify-between md:gap-12"><ImageCarousel className="w-full min-w-0 md:w-1/2 md:shrink-0" images={[
    { src: adventureImage, alt: 'Friends wearing life jackets enjoy boating at Pawna Boating and Jungle River Camping.' },
    { src: playImage, alt: 'Outdoor activities at Pawna: cricket, archery, badminton and flying disc, alongside lakeside boating, camping and bonfires.' },
  ]} /><div className="w-full min-w-0 px-3 pb-8 pt-4 sm:px-8 md:max-w-xl md:flex-1 md:self-center md:pb-8 md:pt-4 md:pl-0 md:pr-8"><h2 className="font-sans text-[clamp(1.75rem,3.2vw,3rem)] font-black uppercase leading-tight text-white"><span className="block whitespace-nowrap text-[clamp(1.25rem,4.6vw,2.25rem)] tracking-tight">Good Days Don’t Need</span><span className="mt-2 inline-block -skew-x-6 bg-[#F8C454] px-3 py-1 text-black"><span className="inline-block skew-x-6">A Screen.</span></span></h2><div aria-hidden="true" className="mt-6 h-1 w-14 rounded-full bg-secondary" /><p className="mt-6 max-w-md text-base leading-7 text-white/85">A boat ride. One more game. A splash in the pool. Fill your day with the things you never quite find time for.</p><ul className="my-8 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-6">{activities.filter(a => ['Boating','Swimming pool','Archery','Kids play area'].includes(a.name)).map(a => <li className="flex items-center gap-3 text-sm font-medium" key={a.name}><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15"><Icon name={a.icon} className="size-6 text-white" /></span>{a.name}</li>)}</ul><Button href="/experiences" className="bg-[#F8C454]! text-black! hover:bg-[#F8C454]!">Find your next adventure</Button></div></div></section><HangingPhotoGallery images={[
    { src: tentImage, alt: 'Pawna tent accommodation.', caption: 'Your outdoor escape' },
    { src: infoImage, alt: 'Pawna getaway information.', caption: 'Plan your getaway' },
    { src: info2Image, alt: 'More information about the Pawna getaway.', caption: 'Discover a little more' },
    { src: locationImage, alt: 'Pawna location information.', caption: 'Find your way here' },
    { src: partyImage, alt: 'Party moments at Pawna.', caption: 'Celebrate together' },
  ]} /><VideoGallery
    spacing="pt-2 pb-6 md:pt-4 md:pb-10"
    videos={getawayVideos}
    loading={videosLoading}
    error={videosError}
    eyebrow=""
    title=""
    description=""
  /><ReviewsSection /><div className="page-width py-12 md:py-16"><CampFacilities /><div className="mt-6"><Button href="/plan-your-visit">View timings & booking details</Button></div></div></>
}

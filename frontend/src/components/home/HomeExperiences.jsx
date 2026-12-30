import { Link } from 'react-router-dom'
import Reveal from '../Reveal'
import boatingPhoto from '../../assets/editorial/pawna-boating-sunset.webp'
import campingPhoto from '../../assets/glamping-tents-comp.webp'
import riverPhoto from '../../assets/editorial/pawna-pool.webp'
import bonfirePhoto from '../../assets/editorial/pawna-bonfire.webp'
import groupPhoto from '../../assets/editorial/pawna-friends-camp.webp'

const experienceHighlights = [
  {
    id: 'boating',
    name: 'Boating',
    description: 'Glide across calm lakeside waters framed by lush Sahyadri hills at golden hour.',
    image: boatingPhoto,
    alt: 'Guests boating across calm reflective water at Pawna Lake during sunset',
    href: '/experiences',
    featured: true,
  },
  {
    id: 'lakeside-camping',
    name: 'Lakeside Camping',
    description: 'Unwind in lantern-lit tents just steps from the shoreline under open night skies.',
    image: campingPhoto,
    alt: 'Warmly lit lakeside camping tent at Pawna against a golden sunset sky',
    href: '/stays/camping',
    featured: true,
  },
  {
    id: 'river-adventures',
    name: 'River Adventures',
    description: 'Refreshing swimming pool sessions, water time and open-air lakeside relaxation.',
    image: riverPhoto,
    alt: 'Sunlit swimming pool surrounded by tall green trees at Pawna camp',
    href: '/experiences',
  },
  {
    id: 'bonfire-music',
    name: 'Bonfire & Music',
    description: 'Gather around crackling wood fires with fresh barbecue starters and evening music.',
    image: bonfirePhoto,
    alt: 'Warm glowing camp bonfire logs burning in the evening at Pawna',
    href: '/experiences',
  },
  {
    id: 'group-activities',
    name: 'Group Activities',
    description: 'Cricket, archery, badminton, carrom and wide lawns built for friends and families.',
    image: groupPhoto,
    alt: 'Friends celebrating outdoors on the camp grounds at Pawna',
    href: '/experiences',
  },
]

export default function HomeExperiences() {
  const featured = experienceHighlights.slice(0, 2)
  const secondary = experienceHighlights.slice(2)

  return (
    <section className="bg-[#FBF8F1] py-20 md:py-28" aria-labelledby="experiences-heading">
      <div className="page-width">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="home-eyebrow">Experiences</p>
            <h2 id="experiences-heading" className="home-section-title mt-3">
              Make Memories by the Water
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-[#4c5851] sm:text-[15px]">
            From peaceful lake moments to exciting outdoor adventures, discover everything Pawna has to offer.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
          {featured.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.08}>
              <article className="home-exp-tile home-exp-tile-featured group">
                <Link to={item.href} className="block h-full">
                  <div className="home-exp-media aspect-[16/11]">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className="home-exp-image"
                    />
                    <div className="home-exp-scrim" aria-hidden="true" />
                    <div className="home-exp-caption">
                      <h3 className="font-display text-2xl font-medium text-[#FBF8F1] sm:text-[1.75rem]">
                        {item.name}
                      </h3>
                      <p className="mt-2 max-w-md text-sm leading-6 text-[#FBF8F1]/82">
                        {item.description}
                      </p>
                      <span className="home-exp-link mt-4">
                        Explore Experience <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3 lg:mt-8 lg:gap-8">
          {secondary.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.08}>
              <article className="home-exp-tile group">
                <Link to={item.href} className="block h-full">
                  <div className="home-exp-media aspect-[4/4.6]">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className="home-exp-image"
                    />
                    <div className="home-exp-scrim" aria-hidden="true" />
                    <div className="home-exp-caption">
                      <h3 className="font-display text-xl font-medium text-[#FBF8F1] sm:text-2xl">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[#FBF8F1]/82">
                        {item.description}
                      </p>
                      <span className="home-exp-link mt-4">
                        Explore Experience <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

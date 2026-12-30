import { Link } from 'react-router-dom'
import Reveal from '../Reveal'
import scenicPhoto from '../../assets/editorial/pawna-river-ride.webp'

const reasons = [
  {
    number: '01',
    title: 'Beautiful natural surroundings',
    detail: 'Two acres of open riverside greenery framed by the Sahyadri ranges and calm backwaters of Pawna.',
  },
  {
    number: '02',
    title: 'Exciting boating experiences',
    detail: 'Drift out across tranquil waters with life jackets provided and views of the hills from the lake.',
  },
  {
    number: '03',
    title: 'Peaceful lakeside camping',
    detail: 'Choose from exclusive tents, glamping stays, container rooms or waterfront villas steps from the shore.',
  },
  {
    number: '04',
    title: 'Memorable bonfire evenings',
    detail: 'Unwind after sunset with warm barbecue starters, crackling wood fires, unlimited dinner and starlit skies.',
  },
  {
    number: '05',
    title: 'Perfect for friends, couples and families',
    detail: 'Open lawns, swimming pool, kids play area and indoor-outdoor games designed for every generation.',
  },
]

export default function HomeWhyPawna() {
  return (
    <section className="bg-[#14251D] py-20 text-[#FBF8F1] md:py-28" aria-labelledby="why-pawna-heading">
      <div className="page-width">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <figure className="m-0">
              <div className="overflow-hidden bg-[#1c3328]">
                <img
                  src={scenicPhoto}
                  alt="Guests boating along the lush green riverbank at Pawna Lake"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <figcaption className="mt-4 flex items-center justify-between border-t border-white/12 pt-3 text-xs tracking-wide text-[#FBF8F1]/60">
                <span>Pawna Riverside, Yelse</span>
                <span>Lonavala · Maharashtra</span>
              </figcaption>
            </figure>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5A900]">
                Why Pawna
              </p>
              <h2 id="why-pawna-heading" className="mt-3 font-display text-3xl font-medium leading-[1.12] tracking-tight text-[#FBF8F1] sm:text-4xl lg:text-5xl">
                More Than Just a Getaway
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-[#FBF8F1]/74 sm:text-[15px]">
                Every detail of your stay is paced around the water, open skies and unhurried time together—away from city noise and crowded resorts.
              </p>
            </Reveal>

            <ol className="mt-10 divide-y divide-white/12 border-t border-white/12">
              {reasons.map((item, idx) => (
                <Reveal key={item.number} delay={idx * 0.05}>
                  <li className="grid gap-2 py-5 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-4">
                    <span className="font-display text-sm italic text-[#F5A900]/90">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#FBF8F1] sm:text-base">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-[#FBF8F1]/68">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>

            <div className="mt-9">
              <Link to="/plan-your-visit" className="home-cta-gold">
                <span>Plan Your Escape</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

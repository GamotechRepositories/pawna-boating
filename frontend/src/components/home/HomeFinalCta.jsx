import { Link } from 'react-router-dom'
import Reveal from '../Reveal'
import sunsetCampPhoto from '../../assets/home.webp'

export default function HomeFinalCta() {
  return (
    <section className="relative isolate overflow-hidden bg-[#14251D] py-24 text-[#FBF8F1] md:py-32" aria-labelledby="final-cta-heading">
      <img
        src={sunsetCampPhoto}
        alt="Warm evening lights across the outdoor dining pavilion and camp grounds at Pawna Lake at sunset"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-20 size-full object-cover object-center"
      />
      <div className="home-final-scrim absolute inset-0 -z-10" aria-hidden="true" />

      <div className="page-width">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5A900]">
            Pawna Lake · Lonavala
          </p>
          <h2 id="final-cta-heading" className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-tight text-[#FBF8F1] sm:text-5xl">
            Your Next Great Escape Starts at Pawna.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#FBF8F1]/82 sm:text-base sm:leading-8">
            Bring your people, leave the routine behind and experience nature differently.
          </p>
          <div className="mt-9 flex justify-center">
            <Link to="/plan-your-visit" className="home-cta-gold">
              <span>Plan Your Visit</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

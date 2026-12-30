import { Link } from 'react-router-dom'
import Reveal from './Reveal'
export default function StayCard({ stay, index, title = stay.name, carousel = false }) {
  const Wrapper = carousel ? 'div' : Reveal
  const wrapperProps = carousel ? {} : { className: 'h-full', delay: Math.min(index, 3) * 0.14 }
  return <Wrapper {...wrapperProps}>
    <article className={`group ${carousel ? 'h-auto' : 'h-full'} overflow-hidden rounded-2xl border border-sand bg-white shadow-sm transition-shadow hover:shadow-lg`}>
      <Link to={`/stays/${stay.id}`} className="block">
        <div className="relative">
          <div className="overflow-hidden bg-sand">
            <img src={stay.image} alt={`${stay.name} inspiration — illustrative photography`} loading="lazy" className="aspect-[4/4.5] w-full object-cover transition-transform duration-1000 ease-in-out motion-safe:group-hover:scale-105" />
          </div>
          <div className="relative z-10 -mt-7 bg-white px-2 py-2.5 sm:px-3 text-center">
            <h3 className="text-base leading-tight font-semibold text-mountain">{title}</h3>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs tabular-nums">
              <span className="whitespace-nowrap"><strong className="font-semibold text-forest">₹{stay.pricePerPerson}</strong> <span className="text-forest/75">per person</span></span>
              <span aria-hidden="true" className="text-forest/30">·</span>
              <span className="whitespace-nowrap"><strong className="font-semibold text-forest">₹{stay.pricePerCouple}</strong> <span className="text-forest/75">per couple</span></span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  </Wrapper>
}

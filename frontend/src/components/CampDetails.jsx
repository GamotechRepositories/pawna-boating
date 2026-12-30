import Reveal from './Reveal'
import PackageOverview from './PackageOverview'
import StayScheduleTimeline from './StayScheduleTimeline'
import BookingPolicyAccordion from './BookingPolicyAccordion'

export function CampFacilities({ stay }) {
  return <PackageOverview stay={stay} />
}

export default function CampDetails({ stay }) {
  return (
    <div className="mt-14 space-y-16 md:mt-20 md:space-y-24">
      <Reveal>
        <PackageOverview stay={stay} />
      </Reveal>
      <Reveal delay={0.05}>
        <StayScheduleTimeline stay={stay} />
      </Reveal>
      <Reveal delay={0.05}>
        <BookingPolicyAccordion stay={stay} />
      </Reveal>
    </div>
  )
}

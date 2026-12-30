import { useState } from 'react'
import Icon from './Icon'

const defaultSchedule = [
  {
    id: 'check-in',
    label: 'Check-in & lakeside welcome',
    time: '4:00 pm onwards',
    icon: 'login',
    detail: 'Arrive at Yelse, Pawna, settle into your stay, and take in the riverside views across the 2-acre camp.',
    windowHours: [15, 16.5],
  },
  {
    id: 'snacks',
    label: 'Welcome tea & pakoda',
    time: '4:00 – 6:00 pm',
    icon: 'coffee',
    detail: 'Freshly brewed tea and hot evening snacks served while you unwind by the water or head out for games.',
    windowHours: [16.5, 18.5],
  },
  {
    id: 'bbq',
    label: 'Limited BBQ · veg & non-veg',
    time: '7:00 – 8:00 pm',
    icon: 'flame',
    detail: 'Smoky evening barbecue starters prepared fresh as the sun sets and the bonfire comes alive.',
    windowHours: [18.5, 21],
  },
  {
    id: 'dinner',
    label: 'Unlimited dinner · veg & non-veg',
    time: '9:30 – 11:00 pm',
    icon: 'utensils',
    detail: 'Hearty homestyle buffet dinner with vegetarian and non-vegetarian options under the open sky.',
    windowHours: [21, 23.5],
  },
  {
    id: 'silent-hours',
    label: 'Quiet lakeside hours',
    time: '11:30 pm – 8:00 am',
    icon: 'moon',
    detail: 'Music winds down for a peaceful, starlit night by the lake so every guest rests comfortably.',
    windowHours: [23.5, 8.25],
  },
  {
    id: 'breakfast',
    label: 'Morning breakfast & tea',
    time: '8:30 – 10:00 am',
    icon: 'coffee',
    detail: 'Wake up to crisp Pawna air with hot morning tea and a freshly cooked camp breakfast.',
    windowHours: [8.25, 10.25],
  },
  {
    id: 'check-out',
    label: 'Check-out',
    time: '11:00 am',
    icon: 'logout',
    detail: 'Leisurely wrap up your morning by the water before heading back refreshed.',
    windowHours: [10.25, 15],
  },
]

function inferScheduleIcon(label) {
  if (/check-in|arrival/i.test(label)) return 'login'
  if (/check-out|departure/i.test(label)) return 'logout'
  if (/tea|breakfast|coffee|snacks/i.test(label)) return 'coffee'
  if (/bbq|bonfire|fire/i.test(label)) return 'flame'
  if (/dinner|lunch|meal/i.test(label)) return 'utensils'
  if (/silent|quiet|night|sleep/i.test(label)) return 'moon'
  if (/pool|boat|lake/i.test(label)) return 'waves'
  return 'clock'
}

function normalizeSchedule(input) {
  if (!Array.isArray(input) || !input.length) return defaultSchedule
  const normalized = input
    .map((entry, idx) => {
      if (Array.isArray(entry)) {
        const [label, time, icon, detail] = entry
        if (!label) return null
        return {
          id: `stop-${idx}`,
          label: String(label).trim(),
          time: String(time || '').trim(),
          icon: icon || inferScheduleIcon(String(label)),
          detail: String(detail || '').trim(),
        }
      }
      if (entry && typeof entry === 'object') {
        const label = String(entry.label ?? entry.title ?? entry.activity ?? '').trim()
        if (!label) return null
        return {
          id: entry.id || `stop-${idx}`,
          label,
          time: String(entry.time ?? entry.timing ?? '').trim(),
          icon: entry.icon || inferScheduleIcon(label),
          detail: String(entry.detail ?? entry.description ?? '').trim(),
        }
      }
      return null
    })
    .filter(Boolean)
  return normalized.length ? normalized : defaultSchedule
}

function initialActiveIndex(items) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date())
    const hour = Number(parts.find(part => part.type === 'hour')?.value)
    const minute = Number(parts.find(part => part.type === 'minute')?.value)
    const current = hour + minute / 60
    const match = items.findIndex(item => {
      if (!Array.isArray(item.windowHours)) return false
      const [start, end] = item.windowHours
      return start <= end ? current >= start && current < end : current >= start || current < end
    })
    return match >= 0 ? match : 0
  } catch {
    return 0
  }
}

export default function StayScheduleTimeline({ stay, schedule }) {
  const source = schedule ?? stay?.schedule ?? stay?.package?.schedule
  const items = normalizeSchedule(source)
  const [activeIndex, setActiveIndex] = useState(() => initialActiveIndex(items))
  const safeIndex = Math.min(activeIndex, items.length - 1)
  const activeItem = items[safeIndex]

  function move(delta) {
    setActiveIndex(current => (current + delta + items.length) % items.length)
  }

  return (
    <section className="pkg-schedule-band" aria-labelledby="schedule-heading">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] lg:gap-16">
        <div className="min-w-0 lg:sticky lg:top-24">
          <p className="pkg-eyebrow">Stay schedule</p>
          <h2 id="schedule-heading" className="pkg-section-title mt-3">
            Your stay, hour by hour
          </h2>
          <p className="mt-4 max-w-[40ch] text-[15px] leading-[1.75] text-[#324036]">
            Select any moment on the timeline to preview how your overnight escape unfolds from arrival to morning checkout.
          </p>

          {activeItem && (
            <div className="pkg-timeline-spotlight mt-7" aria-live="polite">
              <div className="flex items-center justify-between gap-3">
                <span className="pkg-spotlight-step">
                  {String(safeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                </span>
                {activeItem.time && <span className="pkg-spotlight-time">{activeItem.time}</span>}
              </div>

              <div className="mt-4 flex items-start gap-3.5">
                <span className="pkg-spotlight-icon">
                  <Icon name={activeItem.icon} className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-xl leading-snug text-[#1c241e]">{activeItem.label}</h3>
                  {activeItem.detail && (
                    <p className="mt-2 text-sm leading-6 text-[#344339]">{activeItem.detail}</p>
                  )}
                </div>
              </div>

              {items.length > 1 && (
                <div className="mt-5 flex items-center justify-between border-t border-[#1c241e]/10 pt-4">
                  <button
                    type="button"
                    onClick={() => move(-1)}
                    aria-label="Previous schedule activity"
                    className="pkg-step-btn"
                  >
                    <Icon name="chevronLeft" className="size-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => move(1)}
                    aria-label="Next schedule activity"
                    className="pkg-step-btn"
                  >
                    <span>Next</span>
                    <Icon name="chevronRight" className="size-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <ol className="pkg-timeline" aria-label="Overnight stay timeline">
          {items.map((item, idx) => {
            const isActive = idx === safeIndex
            return (
              <li key={item.id} className={`pkg-timeline-entry ${isActive ? 'is-active' : ''}`}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className="pkg-timeline-trigger"
                >
                  <span className="pkg-timeline-marker" aria-hidden="true" />
                  <span className="pkg-timeline-body">
                    <span className="pkg-timeline-row">
                      <span className="pkg-timeline-activity">
                        <Icon name={item.icon} className="size-4 shrink-0 text-[#3B666B]" />
                        <span>{item.label}</span>
                      </span>
                      {item.time && <span className="pkg-timeline-time">{item.time}</span>}
                    </span>
                    {isActive && item.detail && (
                      <span className="pkg-timeline-detail lg:hidden">{item.detail}</span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

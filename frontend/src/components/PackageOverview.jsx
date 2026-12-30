import { useId, useState } from 'react'
import { stayPackages } from '../utility/packages'
import { extractDynamicPrices } from '../utility/displayPricing'
import Icon from './Icon'

const fallbackFacilities = [
  'Exclusive tents and glamping huts',
  'Waterfront villas',
  'Welcome snacks and tea',
  'Limited BBQ — vegetarian and non-vegetarian',
  'Unlimited dinner — vegetarian and non-vegetarian',
  'Breakfast and tea before checkout',
  'Swimming pool and boating',
  'Music, dance floor and bonfire',
  'Kids play area',
  'Indoor games: chess, carrom, darts and archery',
  'Outdoor games: cricket, badminton, table tennis and fishing',
]

const COLLAPSED_LIMIT = 6

function inclusionIcon(label) {
  if (/tent|glamping/i.test(label)) return 'campTent'
  if (/villa|container|accommodation|room/i.test(label)) return 'cabin'
  if (/tea|breakfast|snacks/i.test(label)) return 'coffee'
  if (/bbq|bonfire/i.test(label)) return 'flame'
  if (/dinner|meal|lunch/i.test(label)) return 'utensils'
  if (/pool|boating|lake|water|river/i.test(label)) return 'waves'
  if (/music|dance/i.test(label)) return 'music'
  if (/kids|family|child/i.test(label)) return 'family'
  if (/indoor|chess|carrom|darts|archery/i.test(label)) return 'games'
  if (/outdoor|cricket|badminton|tennis|fishing/i.test(label)) return 'ball'
  return 'check'
}

function groupInclusions(items) {
  const buckets = [
    { id: 'stay', title: 'Stay & Shelter', match: /tent|glamping|villa|container|accommodation|room/i, items: [] },
    { id: 'dining', title: 'Dining & Evening', match: /tea|snacks|bbq|dinner|breakfast|bonfire|meal|food/i, items: [] },
    { id: 'outdoors', title: 'Water & Outdoors', match: /pool|boating|water|outdoor|fishing|cricket|badminton|lake/i, items: [] },
    { id: 'leisure', title: 'Music, Family & Games', match: /music|dance|kids|indoor|chess|carrom|darts|archery|play/i, items: [] },
    { id: 'more', title: 'Included Essentials', match: null, items: [] },
  ]
  for (const raw of items) {
    const label = String(raw || '').trim()
    if (!label) continue
    const bucket = buckets.find(group => group.match && group.match.test(label)) || buckets[buckets.length - 1]
    bucket.items.push(label)
  }
  return buckets.filter(group => group.items.length > 0)
}

function sliceGroups(groups, limit) {
  let remaining = limit
  const visible = []
  for (const group of groups) {
    if (remaining <= 0) break
    const subset = group.items.slice(0, remaining)
    if (subset.length) {
      visible.push({ ...group, items: subset })
      remaining -= subset.length
    }
  }
  return visible
}

export default function PackageOverview({ stay }) {
  const [expanded, setExpanded] = useState(false)
  const listId = useId()
  const selectedPackage = stay ? (stay.package || stayPackages[stay.id]) : null
  const inclusions = (selectedPackage?.inclusions?.length ? selectedPackage.inclusions : fallbackFacilities).filter(Boolean)
  const prices = stay ? extractDynamicPrices(stay) : []
  const groups = groupInclusions(inclusions)
  const canExpand = inclusions.length > COLLAPSED_LIMIT
  const displayedGroups = expanded || !canExpand ? groups : sliceGroups(groups, COLLAPSED_LIMIT)
  const hiddenCount = Math.max(0, inclusions.length - COLLAPSED_LIMIT)
  const accommodation = String(selectedPackage?.accommodation || stay?.accommodation || '').trim()

  return (
    <section className="pkg-section" aria-labelledby="facilities-heading">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
        <div className="min-w-0 lg:sticky lg:top-24">
          <p className="pkg-eyebrow">Package overview</p>
          <h2 id="facilities-heading" className="pkg-section-title mt-3">
            {selectedPackage?.title || 'Our camping packages'}
          </h2>

          {prices.length > 0 && (
            <div className="pkg-overview-pricing mt-5">
              {prices.map((entry, idx) => (
                <span key={entry.key} className="pkg-overview-price-item">
                  {idx > 0 && <span aria-hidden="true" className="pkg-overview-price-sep">/</span>}
                  <strong className="font-semibold tabular-nums text-[#1c241e]">{entry.formatted}</strong>
                  {entry.label && <span className="text-[#4b5950]"> {entry.label}</span>}
                </span>
              ))}
            </div>
          )}

          {accommodation && (
            <p className="mt-4 text-sm font-medium text-[#3B666B]">{accommodation}</p>
          )}

          <p className="mt-4 max-w-[42ch] text-[15px] leading-[1.78] text-[#324036]">
            {stay?.description || 'Pawna Boating & Jungle River Camp, Yelse, Pawna. Spread across 2 riverside acres with a swimming pool, boating, evening bonfire, music floor and open play areas.'}
          </p>

          {inclusions.length > 0 && (
            <p className="mt-6 border-t border-[#1c241e]/10 pt-4 text-xs font-medium tracking-wide text-[#56645a]">
              {inclusions.length} included {inclusions.length === 1 ? 'experience' : 'experiences'} · Yelse, Pawna
            </p>
          )}
        </div>

        <div id={listId} className="min-w-0 space-y-8">
          {displayedGroups.map(group => (
            <div key={group.id} className="pkg-amenity-group">
              <div className="pkg-amenity-group-head">
                <h3>{group.title}</h3>
                <span className="pkg-amenity-rule" aria-hidden="true" />
              </div>
              <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {group.items.map(item => (
                  <li key={item} className="pkg-amenity-item">
                    <span className="pkg-amenity-icon">
                      <Icon name={inclusionIcon(item)} className="size-[18px]" />
                    </span>
                    <span className="min-w-0 text-sm leading-6 text-[#243028]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {canExpand && (
            <div className="pt-2">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={listId}
                onClick={() => setExpanded(current => !current)}
                className="pkg-expand-btn"
              >
                <span>{expanded ? 'Show fewer inclusions' : `Show all ${inclusions.length} inclusions (+${hiddenCount} more)`}</span>
                <Icon name="chevronDown" className={`size-4 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPayload, editValues } from '../src/utility/adminContent.js'
import { calculateStayTotal, normalizeStayPrices } from '../src/utility/stayPricing.js'

test('editing retains numeric zero, nullable rating and published state', () => {
  const values = editValues('reviews', { name: 'Guest', text: 'Lovely stay', rating: null, sort_order: 0, is_published: true })
  const payload = buildPayload('reviews', values, 'review-id')
  assert.equal(payload.rating, null)
  assert.equal(payload.sort_order, 0)
  assert.equal(payload.is_published, true)
  assert.equal(payload.source_url, null)
  assert.equal(Object.hasOwn(payload, 'id'), false)
})
test('new content defaults to a hidden draft', () => {
  assert.equal(editValues('video_gallery').is_published, false)
})
test('stay payload preserves primary key, dual prices, and inclusions', () => {
  const values = editValues('staying_experiences', {
    id: 'camping', name: 'Camping', price: 999, price_unit: 'per person', description: 'A stay', image_url: '/media/tents-comp.webp',
    package_title: 'Camping package', accommodation: 'Tent', inclusions: ['Dinner', 'Breakfast'],
  })
  assert.equal(values.price_per_person, 999)
  assert.equal(values.price_per_couple, 1998)
  values.id = 'changed-id'
  values.price_per_couple = '1899'
  values.inclusions = ' Dinner \n\n Breakfast\n'
  const payload = buildPayload('staying_experiences', values, 'camping')
  assert.equal(payload.id, 'camping')
  assert.equal(payload.price_per_person, 999)
  assert.equal(payload.price_per_couple, 1899)
  assert.equal(payload.price, 999)
  assert.equal(payload.price_unit, 'per person')
  assert.deepEqual(payload.inclusions, ['Dinner', 'Breakfast'])
})
test('dual pricing derives fallback rates and computes totals accurately', () => {
  const container = normalizeStayPrices({ price: 3300, price_unit: 'per couple' })
  assert.equal(container.pricePerPersonAmount, 1650)
  assert.equal(container.pricePerCoupleAmount, 3300)
  assert.equal(container.pricePerPerson, '1,650')
  assert.equal(container.pricePerCouple, '3,300')

  const personQuote = calculateStayTotal({ price_per_person: 1149, price_per_couple: 2200 }, 'per person', 3)
  assert.deepEqual(personQuote, { priceUnit: 'per person', unitPrice: 1149, units: 3, total: 3447 })

  const coupleQuote = calculateStayTotal({ price_per_person: 1149, price_per_couple: 2200 }, 'per couple', 3)
  assert.deepEqual(coupleQuote, { priceUnit: 'per couple', unitPrice: 2200, units: 2, total: 4400 })
})
test('invalid ratings and fractional sort orders are rejected', () => {
  const values = { ...editValues('reviews'), name: 'Guest', text: 'Review' }
  assert.throws(() => buildPayload('reviews', { ...values, rating: 6 }), /Rating/)
  assert.throws(() => buildPayload('reviews', { ...values, rating: 2.5 }), /Rating/)
  assert.throws(() => buildPayload('reviews', { ...values, sort_order: 0.5 }), /whole number/)
})
test('active script URLs are rejected and optional media stays nullable', () => {
  const values = { ...editValues('video_gallery'), id: 'new-video', title: 'Video', video_url: 'https://example.com/video.mp4' }
  assert.equal(buildPayload('video_gallery', values).poster_url, null)
  assert.throws(() => buildPayload('video_gallery', { ...values, video_url: 'javascript:alert(1)' }), /HTTP URL/)
  assert.throws(() => buildPayload('video_gallery', { ...values, id: 'Invalid ID' }), /lowercase/)
})

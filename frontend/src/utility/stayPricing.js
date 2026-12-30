function toNumber(value) {
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value.replaceAll(',', '').trim())
  return Number.NaN
}

function roundMoney(amount) {
  return Math.round(amount * 100) / 100
}

export function formatINR(amount) {
  return Number(amount).toLocaleString('en-IN')
}

export function normalizeStayPrices(row) {
  const unit = row?.price_unit ?? row?.priceUnit ?? 'per person'
  const legacyPrice = toNumber(row?.price)
  const rawPerson = row?.price_per_person ?? row?.pricePerPerson
  const rawCouple = row?.price_per_couple ?? row?.pricePerCouple

  const parsedPerson = rawPerson !== undefined && rawPerson !== null && rawPerson !== '' ? toNumber(rawPerson) : Number.NaN
  const parsedCouple = rawCouple !== undefined && rawCouple !== null && rawCouple !== '' ? toNumber(rawCouple) : Number.NaN

  const pricePerPersonAmount = Number.isFinite(parsedPerson)
    ? roundMoney(parsedPerson)
    : Number.isFinite(legacyPrice)
      ? roundMoney(unit === 'per couple' ? legacyPrice / 2 : legacyPrice)
      : Number.NaN

  const pricePerCoupleAmount = Number.isFinite(parsedCouple)
    ? roundMoney(parsedCouple)
    : Number.isFinite(legacyPrice)
      ? roundMoney(unit === 'per couple' ? legacyPrice : legacyPrice * 2)
      : Number.NaN

  return {
    pricePerPersonAmount,
    pricePerCoupleAmount,
    pricePerPerson: Number.isFinite(pricePerPersonAmount) ? formatINR(pricePerPersonAmount) : '',
    pricePerCouple: Number.isFinite(pricePerCoupleAmount) ? formatINR(pricePerCoupleAmount) : '',
    price: Number.isFinite(pricePerPersonAmount) ? formatINR(pricePerPersonAmount) : (row?.price ?? ''),
    priceUnit: unit,
  }
}

export function calculateStayTotal(stay, priceUnit, guests) {
  const guestCount = Number(guests)
  if (!stay || !Number.isInteger(guestCount) || guestCount < 1) return null
  const normalized = normalizeStayPrices(stay)
  const isCouple = priceUnit === 'per couple'
  const unitPrice = isCouple ? normalized.pricePerCoupleAmount : normalized.pricePerPersonAmount
  if (!Number.isFinite(unitPrice) || unitPrice <= 0) return null
  const units = isCouple ? Math.ceil(guestCount / 2) : guestCount
  return {
    priceUnit: isCouple ? 'per couple' : 'per person',
    unitPrice,
    units,
    total: roundMoney(unitPrice * units),
  }
}

function parseAmount(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null
  if (typeof value === 'string') {
    const cleaned = value.replaceAll(',', '').trim()
    if (!cleaned) return null
    const parsed = Number(cleaned)
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
  }
  return null
}

export function formatDynamicAmount(amount, currency) {
  if (!Number.isFinite(amount)) return null
  const fractionDigits = Number.isInteger(amount) ? 0 : 2
  if (typeof currency === 'string' && currency.trim()) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currency.trim(),
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: 2,
      }).format(amount)
    } catch {
      return `${currency.trim()} ${amount.toLocaleString(undefined, { minimumFractionDigits: fractionDigits, maximumFractionDigits: 2 })}`
    }
  }
  return amount.toLocaleString(undefined, { minimumFractionDigits: fractionDigits, maximumFractionDigits: 2 })
}

function labelFromKey(key) {
  return key
    .replace(/^price_/, '')
    .replace(/^price/, '')
    .replace(/Amount$/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replaceAll('_', ' ')
    .trim()
    .toLowerCase()
}

export function extractDynamicPrices(stay) {
  if (!stay || typeof stay !== 'object') return []

  const list = Array.isArray(stay.prices) ? stay.prices : Array.isArray(stay.rates) ? stay.rates : null
  if (list) {
    return list
      .map((item, idx) => {
        const amount = parseAmount(item?.amount ?? item?.price)
        if (amount === null) return null
        const formatted = formatDynamicAmount(amount, item?.currency ?? stay.currency)
        if (!formatted) return null
        return {
          key: item?.id ?? item?.key ?? `${idx}`,
          amount,
          formatted,
          label: String(item?.label ?? item?.unit ?? item?.price_unit ?? '').trim(),
        }
      })
      .filter(Boolean)
  }

  const dynamicSnakeKeys = Object.keys(stay).filter(key => key.startsWith('price_') && key !== 'price_unit')
  if (dynamicSnakeKeys.length) {
    const entries = dynamicSnakeKeys
      .map(key => {
        const amount = parseAmount(stay[key])
        if (amount === null) return null
        const formatted = formatDynamicAmount(amount, stay.currency)
        if (!formatted) return null
        return { key, amount, formatted, label: labelFromKey(key) }
      })
      .filter(Boolean)
    if (entries.length) return entries
  }

  const dynamicMappedKeys = Object.keys(stay).filter(key => /^pricePer[A-Z][a-zA-Z0-9]*Amount$/.test(key))
  if (dynamicMappedKeys.length) {
    const entries = dynamicMappedKeys
      .map(key => {
        const amount = parseAmount(stay[key])
        if (amount === null) return null
        const formatted = formatDynamicAmount(amount, stay.currency)
        if (!formatted) return null
        return { key, amount, formatted, label: labelFromKey(key) }
      })
      .filter(Boolean)
    if (entries.length) return entries
  }

  const fallbackAmount = parseAmount(stay.price)
  if (fallbackAmount !== null) {
    const formatted = formatDynamicAmount(fallbackAmount, stay.currency)
    if (formatted) {
      return [{
        key: 'price',
        amount: fallbackAmount,
        formatted,
        label: String(stay.priceUnit ?? stay.price_unit ?? '').trim(),
      }]
    }
  }

  return []
}

// Dashboard copy: paste this entire file into the booking-checkout function editor.
// Standalone dashboard source; no local-file imports are needed.
import { createClient } from 'npm:@supabase/supabase-js@2.119.0'

export class BookingError extends Error {
  constructor(message, status = 400) { super(message); this.status = status }
}
export function credentials(input) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.booking_id || '') || !/^[0-9a-f]{64}$/.test(input.booking_token || '')) {
    throw new BookingError('Invalid booking reference.')
  }
  return { id: input.booking_id, token: input.booking_token }
}
export function validateGuest(input, now = new Date()) {
  const name = String(input.name || '').trim()
  const email = String(input.email || '').trim().toLowerCase()
  const phone = String(input.phone || '').trim()
  const notes = String(input.notes || '').trim()
  const guests = Number(input.guests)
  if (!name || name.length > 100) throw new BookingError('Enter your name (up to 100 characters).')
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BookingError('Enter a valid email address.')
  if (!/^\+?[\d\s()-]{7,25}$/.test(phone) || phone.replace(/\D/g, '').length < 7) throw new BookingError('Enter a valid phone number.')
  if (!Number.isInteger(guests) || guests < 1 || guests > 100) throw new BookingError('Choose between 1 and 100 guests.')
  const date = String(input.date || '')
  const parsed = new Date(`${date}T00:00:00Z`)
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date || date < today) throw new BookingError('Choose a valid visit date, today or later.')
  if (notes.length > 2000) throw new BookingError('Notes must be under 2000 characters.')
  if (!/^[a-z0-9-]+$/.test(String(input.stay || ''))) throw new BookingError('Choose an available stay.')
  return { guest_name: name, email, phone, visit_date: date, guests, notes }
}
export function quoteStay(stay, guests, requestedUnit) {
  const priceUnit = requestedUnit ?? stay?.price_unit
  if (!stay?.is_published || !['per person', 'per couple'].includes(priceUnit)) throw new BookingError('This stay is not available for booking.')
  const rawPrice = priceUnit === 'per couple'
    ? (stay.price_per_couple ?? (stay.price_unit === 'per couple' ? stay.price : Number(stay.price) * 2))
    : (stay.price_per_person ?? (stay.price_unit === 'per person' ? stay.price : Number(stay.price) / 2))
  const unit = Math.round(Number(rawPrice) * 100)
  const units = priceUnit === 'per couple' ? Math.ceil(guests / 2) : guests
  const total = unit * units
  if (!Number.isSafeInteger(total) || unit <= 0) throw new BookingError('This stay does not have a valid online price.')
  return { unit_price_paise: unit, billable_units: units, total_amount_paise: total, price_unit: priceUnit }
}
export async function hashToken(token) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}
export async function verifyHmac(secret, content, signature) {
  if (!/^[0-9a-f]{64}$/i.test(signature || '')) return false
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  const bytes = Uint8Array.from(signature.match(/../g), byte => parseInt(byte, 16))
  return crypto.subtle.verify('HMAC', key, bytes, new TextEncoder().encode(content))
}
export function paymentUpdate(booking, payment) {
  if (!payment || payment.order_id !== booking.razorpay_order_id || payment.currency !== 'INR' || Number(payment.amount) !== Number(booking.total_amount_paise)) throw new BookingError('Payment details do not match this booking.', 409)
  if (!/^pay_[a-zA-Z0-9]+$/.test(payment.id || '')) throw new BookingError('Invalid payment ID.')
  const refunded = Number(payment.amount_refunded || 0)
  if (!Number.isSafeInteger(refunded) || refunded < 0 || refunded > Number(payment.amount)) throw new BookingError('Invalid refund details.', 409)
  return {
    p_order_id: booking.razorpay_order_id, p_payment_id: payment.id,
    p_amount: Number(payment.amount), p_currency: payment.currency,
    p_captured: payment.status === 'captured' || payment.status === 'refunded',
    p_failed: payment.status === 'failed', p_refunded: refunded,
  }
}
export function publicBooking(booking) {
  return {
    booking_id: booking.id, stay_name: booking.stay_name, guests: booking.guests,
    visit_date: booking.visit_date, total_amount_paise: Number(booking.total_amount_paise),
    currency: booking.currency, payment_status: booking.payment_status, booking_status: booking.booking_status,
    razorpay_order_id: booking.razorpay_order_id,
  }
}


function checked(result) {
  if (result.error) {
    const error = new Error(`Database operation failed (${result.error.code || 'unknown'}).`)
    error.code = result.error.code
    throw error
  }
  return result.data
}
export function makeStore(db) {
  return {
    async find(id) { return checked(await db.from('bookings').select('*').eq('id', id).maybeSingle()) },
    async byOrder(id) { return checked(await db.from('bookings').select('*').eq('razorpay_order_id', id).maybeSingle()) },
    async stay(id) { return checked(await db.from('staying_experiences').select('id,name,price,price_unit,price_per_person,price_per_couple,is_published').eq('id', id).maybeSingle()) },
    async recentCount(email) {
      const result = await db.from('bookings').select('id', { count: 'exact', head: true }).eq('email', email).gte('created_at', new Date(Date.now() - 15 * 60000).toISOString())
      checked(result); return result.count || 0
    },
    async insert(row) {
      const result = await db.from('bookings').insert(row)
      if (result.error?.code === '23505') return false
      checked(result); return true
    },
    async attachOrder(id, orderId) { checked(await db.from('bookings').update({ razorpay_order_id: orderId }).eq('id', id)) },
    async setupFailed(id) { checked(await db.from('bookings').update({ payment_status: 'setup_failed' }).eq('id', id).is('razorpay_order_id', null)) },
    async apply(args) { checked(await db.rpc('apply_booking_payment', args)) },
    async claimConfirmationEmail(id) {
      const result = await db.from('bookings').update({ confirmation_email_sent_at: new Date().toISOString() }).eq('id', id).eq('payment_status', 'paid').is('confirmation_email_sent_at', null).select('id')
      checked(result)
      return Boolean(result.data?.length)
    },
    async releaseConfirmationEmail(id) {
      checked(await db.from('bookings').update({ confirmation_email_sent_at: null }).eq('id', id))
    },
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
function formatBookingDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00Z`)
  if (!Number.isFinite(parsed.getTime())) return String(isoDate || '')
  return new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(parsed)
}
function formatINRPaise(paise) {
  const amount = Number(paise || 0) / 100
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`
}
export function buildBookingEmail(booking) {
  const guestName = String(booking.guest_name || 'Guest').trim()
  const stayName = String(booking.stay_name || 'Pawna Stay').trim()
  const visitDate = formatBookingDate(booking.visit_date)
  const amount = formatINRPaise(booking.amount_paid_paise || booking.total_amount_paise)
  const packageLabel = `${booking.billable_units} ${booking.price_unit === 'per couple' ? (booking.billable_units === 1 ? 'couple package' : 'couple packages') : (booking.billable_units === 1 ? 'person package' : 'person packages')}`
  const notes = String(booking.notes || '').trim()
  const subject = `Booking Confirmed: ${stayName} on ${visitDate} — Pawna Boating & Jungle River Camp`
  const notesRow = notes
    ? `<tr><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#5C6B5C;font-size:13px;vertical-align:top;">Guest notes</td><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#202820;font-size:14px;text-align:right;">${escapeHtml(notes)}</td></tr>`
    : ''
  const paymentIdRow = booking.razorpay_payment_id
    ? `<tr><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#5C6B5C;font-size:13px;">Payment ID</td><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#202820;font-size:13px;font-family:monospace;text-align:right;">${escapeHtml(booking.razorpay_payment_id)}</td></tr>`
    : ''
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background-color:#FFFDF7;font-family:'Trebuchet MS',Arial,sans-serif;color:#202820;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFFDF7;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E7E2D8;border-radius:16px;overflow:hidden;">
        <tr>
          <td style="background-color:#087F5B;padding:28px 28px 24px;color:#FFFFFF;">
            <span style="display:inline-block;background-color:#F8C454;color:#202820;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;padding:5px 10px;border-radius:999px;">Payment Received</span>
            <h1 style="margin:14px 0 6px;font-family:Georgia,'Palatino Linotype',serif;font-size:26px;line-height:1.25;font-weight:700;color:#FFFFFF;">Your Pawna escape is booked!</h1>
            <p style="margin:0;font-size:14px;line-height:1.5;color:#E5F8FC;">Pawna Boating &amp; Jungle River Camp · Yelse, Pawna</p>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">Hi <strong>${escapeHtml(guestName)}</strong>,</p>
            <p style="margin:0 0 22px;font-size:14px;line-height:1.65;color:#3B463B;">Thank you for booking with us! We have received your full payment. Keep your booking reference below handy — our camp team will reach out to confirm your arrival details.</p>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #E7E2D8;border-radius:12px;padding:4px 18px;background-color:#FFFDF7;">
              <tr><td style="padding:12px 0;color:#5C6B5C;font-size:13px;">Booking reference</td><td style="padding:12px 0;color:#202820;font-size:13px;font-family:monospace;font-weight:700;text-align:right;word-break:break-all;">${escapeHtml(booking.id)}</td></tr>
              <tr><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#5C6B5C;font-size:13px;">Stay experience</td><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#4B2E1F;font-size:14px;font-weight:700;text-align:right;">${escapeHtml(stayName)}</td></tr>
              <tr><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#5C6B5C;font-size:13px;">Visit date</td><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#202820;font-size:14px;font-weight:600;text-align:right;">${escapeHtml(visitDate)}</td></tr>
              <tr><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#5C6B5C;font-size:13px;">Guests &amp; package</td><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#202820;font-size:14px;text-align:right;">${escapeHtml(booking.guests)} guest${Number(booking.guests) === 1 ? '' : 's'} (${escapeHtml(packageLabel)})</td></tr>
              <tr><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#5C6B5C;font-size:13px;">Amount paid</td><td style="padding:10px 0;border-top:1px solid #E7E2D8;color:#087F5B;font-size:16px;font-weight:700;text-align:right;">${escapeHtml(amount)}</td></tr>
              ${paymentIdRow}
              ${notesRow}
            </table>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:22px;background-color:#E5F8FC;border-radius:12px;">
              <tr>
                <td style="padding:18px 20px;">
                  <p style="margin:0 0 8px;font-family:Georgia,'Palatino Linotype',serif;font-size:16px;font-weight:700;color:#4B2E1F;">Before you head out</p>
                  <p style="margin:0 0 6px;font-size:13px;line-height:1.6;color:#202820;"><strong>Check-in:</strong> 4:00 PM onwards &nbsp;·&nbsp; <strong>Check-out:</strong> 11:00 AM</p>
                  <p style="margin:0 0 6px;font-size:13px;line-height:1.6;color:#202820;"><strong>Location:</strong> Yelse, Pawna</p>
                  <p style="margin:0;font-size:13px;line-height:1.6;color:#202820;"><strong>Included:</strong> Welcome snacks &amp; tea, limited BBQ, unlimited dinner, breakfast with tea, bonfire, swimming pool, and camp games.</p>
                </td>
              </tr>
            </table>
            <p style="margin:22px 0 0;font-size:13px;line-height:1.6;color:#5C6B5C;">Questions or special requests? Call or WhatsApp us at <strong style="color:#202820;">8282841919</strong> or <strong style="color:#202820;">9975212123</strong> and mention your booking reference.</p>
          </td>
        </tr>
        <tr>
          <td style="background-color:#202820;padding:18px 28px;text-align:center;color:#E7E2D8;font-size:12px;line-height:1.6;">
            Pawna Boating &amp; Jungle River Camp · Yelse, Pawna<br>
            We look forward to welcoming you outdoors.
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
  const text = [
    `Hi ${guestName},`,
    '',
    'Thank you for booking with Pawna Boating & Jungle River Camp! We have received your full payment.',
    '',
    `Booking reference: ${booking.id}`,
    `Stay experience: ${stayName}`,
    `Visit date: ${visitDate}`,
    `Guests & package: ${booking.guests} guest${Number(booking.guests) === 1 ? '' : 's'} (${packageLabel})`,
    `Amount paid: ${amount}`,
    ...(booking.razorpay_payment_id ? [`Payment ID: ${booking.razorpay_payment_id}`] : []),
    ...(notes ? [`Guest notes: ${notes}`] : []),
    '',
    'Check-in: 4:00 PM onwards | Check-out: 11:00 AM',
    'Location: Yelse, Pawna',
    'Included: Welcome snacks & tea, limited BBQ, unlimited dinner, breakfast with tea, bonfire, swimming pool, and camp games.',
    '',
    'For questions or arrival coordination, call or WhatsApp 8282841919 or 9975212123 with your booking reference.',
  ].join('\n')
  return { subject, html, text }
}
export function makeMailer({ apiKey, from, replyTo = '', fetcher = fetch }) {
  if (!apiKey) return null
  return async booking => {
    const { subject, html, text } = buildBookingEmail(booking)
    const response = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `booking-confirmation-${booking.id}`,
      },
      body: JSON.stringify({
        from,
        to: [booking.email],
        subject,
        html,
        text,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      throw new Error(`Resend API error (${response.status}): ${detail.slice(0, 200)}`)
    }
    return response.json()
  }
}



export function makeRazorpay({ keyId, keySecret, baseUrl = 'https://api.razorpay.com/v1', fetcher = fetch }) {
  return async (path, body) => {
    let response
    try {
      response = await fetcher(`${baseUrl}${path}`, {
        method: body ? 'POST' : 'GET',
        headers: { Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`, 'Content-Type': 'application/json' },
        ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(12000),
      })
    } catch { throw new BookingError('Payment gateway is unavailable. Please check your booking status before trying again.', 502) }
    if (!response.ok) throw new BookingError('Payment gateway request failed. Please contact the camp with your booking reference.', 502)
    return response.json()
  }
}

export function makeBookingService({ store, razorpay, keyId, keySecret, webhookSecret, mailer = null }) {
  async function owned(input) {
    const { id, token } = credentials(input)
    const booking = await store.find(id)
    if (!booking || booking.access_token_hash !== await hashToken(token)) throw new BookingError('Booking not found.', 404)
    return booking
  }
  async function sendConfirmationIfNeeded(previous, updated) {
    if (!mailer || updated?.payment_status !== 'paid' || !updated.email) return
    let claimed = false
    let usedFallback = false
    try {
      claimed = await store.claimConfirmationEmail(updated.id)
    } catch (error) {
      if (error?.code === '42703') {
        usedFallback = true
        claimed = previous.payment_status !== 'paid'
      } else {
        console.error('Confirmation email claim failed:', error instanceof Error ? error.message : 'unknown')
        return
      }
    }
    if (!claimed) return
    try {
      await mailer(updated)
    } catch (error) {
      console.error('Confirmation email failed:', error instanceof Error ? error.message : 'unknown')
      if (!usedFallback) {
        try { await store.releaseConfirmationEmail(updated.id) } catch { /* Best effort retry unlock. */ }
      }
    }
  }
  async function reconcile(booking, payment) {
    await store.apply(paymentUpdate(booking, payment))
    const updated = await store.find(booking.id)
    await sendConfirmationIfNeeded(booking, updated)
    return updated
  }
  function checkout(booking) { return { ...publicBooking(booking), key_id: keyId } }
  async function create(input) {
    const { id, token } = credentials(input)
    const previous = await store.find(id)
    if (previous) {
      if (previous.access_token_hash !== await hashToken(token)) throw new BookingError('Booking not found.', 404)
      if (previous.booking_status === 'cancelled' && !['paid', 'refunded', 'partially_refunded'].includes(previous.payment_status)) throw new BookingError('This booking was cancelled. Please contact the camp before making another payment.', 409)
      if (!previous.razorpay_order_id) throw new BookingError('Payment setup is incomplete. Contact the camp with your booking reference before creating another booking.', 409)
      return checkout(previous)
    }
    const guest = validateGuest(input)
    if (await store.recentCount(guest.email) >= 5) throw new BookingError('Too many booking attempts. Please try again in 15 minutes or contact the camp.', 429)
    const stay = await store.stay(input.stay)
    const quote = quoteStay(stay, guest.guests, input.price_unit)
    const booking = {
      id, access_token_hash: await hashToken(token), stay_id: stay.id, stay_name: stay.name,
      ...guest, ...quote, currency: 'INR',
    }
    // Insert before contacting the gateway. The primary key also guards concurrent retries.
    if (!await store.insert(booking)) throw new BookingError('Booking is already being prepared. Use Check payment status in a moment.', 409)
    try {
      const order = await razorpay('/orders', {
        amount: quote.total_amount_paise, currency: 'INR', receipt: id,
        notes: { booking_id: id },
      })
      if (!/^order_[a-zA-Z0-9]+$/.test(order.id || '') || Number(order.amount) !== quote.total_amount_paise || order.currency !== 'INR') throw new BookingError('Payment gateway returned unexpected order details.', 502)
      await store.attachOrder(id, order.id)
      return checkout(await store.find(id))
    } catch (error) {
      // A gateway timeout may have created an order. Never blindly retry order creation.
      try { await store.setupFailed(id) } catch { /* Original failure is reported; admin still has the booking. */ }
      throw error
    }
  }
  async function verify(input) {
    const booking = await owned(input)
    if (!booking.razorpay_order_id || input.razorpay_order_id !== booking.razorpay_order_id || !/^pay_[a-zA-Z0-9]+$/.test(input.razorpay_payment_id || '')) throw new BookingError('Invalid payment reference.')
    if (!await verifyHmac(keySecret, `${booking.razorpay_order_id}|${input.razorpay_payment_id}`, input.razorpay_signature)) throw new BookingError('Invalid payment signature.', 401)
    const payment = await razorpay(`/payments/${input.razorpay_payment_id}`)
    return publicBooking(await reconcile(booking, payment))
  }
  async function status(input) {
    const booking = await owned(input)
    if (!booking.razorpay_order_id) return publicBooking(booking)
    const result = await razorpay(`/orders/${booking.razorpay_order_id}/payments`)
    if (!Array.isArray(result.items)) throw new BookingError('Unable to check payment status.', 502)
    // A failed attempt must not take precedence over a later successful payment.
    const payment = result.items.find(p => ['captured', 'refunded'].includes(p.status)) || result.items.find(p => p.status === 'failed')
    return publicBooking(payment ? await reconcile(booking, payment) : booking)
  }
  async function webhook(rawBody, signature) {
    if (!await verifyHmac(webhookSecret, rawBody, signature)) throw new BookingError('Invalid webhook signature.', 401)
    let event
    try { event = JSON.parse(rawBody) } catch { throw new BookingError('Invalid webhook JSON.') }
    if (!['payment.captured', 'payment.authorized', 'payment.failed', 'order.paid', 'refund.processed'].includes(event?.event)) return { received: true, ignored: true }
    const paymentId = event.payload?.payment?.entity?.id || event.payload?.refund?.entity?.payment_id
    if (!/^pay_[a-zA-Z0-9]+$/.test(paymentId || '')) throw new BookingError('Missing payment ID.')
    // Query the current entity; webhook snapshots can arrive late or out of order.
    const payment = await razorpay(`/payments/${paymentId}`)
    const booking = await store.byOrder(payment.order_id)
    if (!booking) return { received: true, ignored: true } // Other payments in the same Razorpay account.
    await reconcile(booking, payment)
    return { received: true }
  }
  return { create, verify, status, webhook }
}


export function secret(name) {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`Missing server configuration: ${name}`)
  return value
}
export function service(webhook = false) {
  const db = createClient(secret('SUPABASE_URL'), secret('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } })
  const keyId = secret('RAZORPAY_KEY_ID')
  const keySecret = secret('RAZORPAY_KEY_SECRET')
  const resendKey = Deno.env.get('RESEND_API_KEY') || ''
  const resendFrom = Deno.env.get('RESEND_FROM_EMAIL') || 'Pawna Boating & Jungle River Camp <onboarding@resend.dev>'
  const resendReplyTo = Deno.env.get('RESEND_REPLY_TO') || ''
  return makeBookingService({
    store: makeStore(db), razorpay: makeRazorpay({ keyId, keySecret }), keyId, keySecret,
    webhookSecret: webhook ? secret('RAZORPAY_WEBHOOK_SECRET') : '',
    mailer: makeMailer({ apiKey: resendKey, from: resendFrom, replyTo: resendReplyTo }),
  })
}


Deno.serve(async request => {
  const origin = request.headers.get('origin') || ''
  let allowed
  try { allowed = secret('APP_ORIGINS').split(',').map(s => s.trim()).filter(Boolean) }
  catch { return Response.json({ error: 'Booking checkout is not configured yet.' }, { status: 503 }) }
  const headers = {
    ...(allowed.includes(origin) ? { 'Access-Control-Allow-Origin': origin } : {}),
    'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin', 'Cache-Control': 'no-store',
  }
  if (origin && !allowed.includes(origin)) return Response.json({ error: 'Origin not allowed.' }, { status: 403, headers })
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (request.method !== 'POST') return Response.json({ error: 'Method not allowed.' }, { status: 405, headers })
  try {
    const raw = await request.text()
    if (raw.length > 12000) throw new BookingError('Request is too large.', 413)
    let input
    try { input = JSON.parse(raw) } catch { throw new BookingError('Invalid JSON.') }
    if (!input || typeof input !== 'object' || !['create', 'verify', 'status'].includes(input.action)) throw new BookingError('Invalid booking action.')
    const backend = service()
    const result = await backend[input.action](input)
    return Response.json(result, { headers })
  } catch (error) {
    const known = error instanceof BookingError
    if (!known) console.error('Booking operation failed:', error instanceof Error ? error.message : 'unknown')
    return Response.json({ error: known ? error.message : 'Unable to process this booking. Contact the camp with your booking reference.' }, { status: known ? error.status : 500, headers })
  }
})

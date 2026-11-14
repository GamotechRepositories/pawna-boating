import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../services/supabase'
import { BookingCard } from '../components/AdminBookings'

export default function AdminBookingDetails() {
  const { bookingId } = useParams()
  const [result, setResult] = useState({ loading: true, booking: null, error: '' })
  const [version, setVersion] = useState(0)
  useEffect(() => {
    let active = true
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingId)) {
      Promise.resolve().then(() => { if (active) setResult({ loading: false, booking: null, error: '' }) })
    } else {
      supabase.from('bookings').select('*').eq('id', bookingId).maybeSingle().then(({ data, error }) => {
        if (active) setResult({ loading: false, booking: data, error: error?.message || '' })
      }).catch(error => { if (active) setResult({ loading: false, booking: null, error: error.message }) })
    }
    return () => { active = false }
  }, [bookingId, version])
  return <section aria-label="Booking details"><Link to="/admin/bookings" className="mb-5 inline-flex min-h-11 items-center font-semibold text-jungle">← Back to bookings</Link>
    {result.loading ? <p role="status">Loading booking…</p> : result.error ? <div className="admin-panel"><p role="alert">{result.error}</p><button className="admin-refresh-button mt-4" onClick={() => { setResult({ loading: true, booking: null, error: '' }); setVersion(value => value + 1) }}>Try again</button></div> : !result.booking ? <p className="admin-panel">Booking not found.</p> : <><BookingCard key={`${result.booking.id}-${result.booking.booking_status}-${result.booking.admin_notes}`} booking={result.booking} onSaved={booking => setResult({ loading: false, booking, error: '' })} /><p className="mt-5 text-xs leading-6 text-forest/70">Confirm only after checking availability. Cancelling a booking does not issue a refund. Process refunds in Razorpay; verified webhook updates appear here.</p></>}
  </section>
}

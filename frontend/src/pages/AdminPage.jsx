import { Fragment, useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Icon from '../components/Icon'
import pawnaLogo from '../assets/pawnaLogo-Photoroom.webp'
import './admin.css'
import AdminBookings from '../components/AdminBookings'
import AdminBookingDetails from './AdminBookingDetails'
import { supabase } from '../services/supabase'
import { sections, editValues, buildPayload } from '../utility/adminContent'
import { normalizeStayPrices } from '../utility/stayPricing'

const button = 'min-h-11 rounded-lg border border-sand px-4 py-2 font-semibold transition-colors hover:bg-sand disabled:cursor-wait disabled:opacity-50'
const primary = `${button} bg-jungle text-white hover:bg-forest`

function ContentEditor({ table, row, onDone, onCancel, onBusy }) {
  const [values, setValues] = useState(() => editValues(table, row))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const update = event => setValues(previous => ({ ...previous, [event.target.name]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }))
  async function save(event) {
    event.preventDefault()
    setError(''); setBusy(true); onBusy(true)
    try {
      const payload = buildPayload(table, values, row?.id)
      const query = row ? supabase.from(table).update(payload).eq('id', row.id) : supabase.from(table).insert(payload)
      const { data, error } = await query.select('id')
      if (error) throw error
      if (!data?.length) throw new Error('Nothing was saved. Check that you still have admin access.')
      onDone('Changes saved. Refresh the website to see them.')
    } catch (error) { setError(error.message) }
    finally { setBusy(false); onBusy(false) }
  }
  return <form onSubmit={save} className="rounded-2xl border border-sand bg-white p-5 sm:p-8">
    <h2 className="font-display text-2xl">{row ? 'Edit' : 'Add'} {sections[table].singular}</h2>
    <p className="mt-2 text-sm text-forest/70">Published content appears on your website. Save as a draft to keep it hidden.</p>
    <fieldset disabled={busy} className="mt-6 grid gap-5 sm:grid-cols-2">
      {sections[table].fields.map(([label, key, type, required]) => <label key={key} className={`field-label ${['textarea', 'lines'].includes(type) ? 'sm:col-span-2' : ''}`}>{label}
        {['textarea', 'lines'].includes(type) ? <textarea name={key} rows={type === 'lines' ? 7 : 4} required={required} maxLength={key === 'text' ? 5000 : undefined} value={values[key]} onChange={update} />
          : type === 'icon' ? <select name={key} value={values[key]} onChange={update}>{[...new Set(['tent', 'home', values[key]])].map(option => <option key={option}>{option}</option>)}</select>
          : <input name={key} type={['money', 'rating'].includes(type) ? 'number' : type === 'url' ? 'url' : 'text'} required={required} disabled={key === 'id' && Boolean(row)} min={type === 'rating' ? 1 : type === 'money' ? 0 : undefined} max={type === 'rating' ? 5 : undefined} step={type === 'money' ? '0.01' : type === 'rating' ? '1' : undefined} maxLength={key === 'name' && table === 'reviews' ? 120 : undefined} value={values[key]} onChange={update} />}
      </label>)}
      <label className="field-label">Display order<input name="sort_order" type="number" step="1" required value={values.sort_order} onChange={update} /><span className="text-xs font-normal">Lower numbers appear first.</span></label>
      <label className="flex min-h-11 items-center gap-3 self-center"><input name="is_published" type="checkbox" className="size-5 accent-jungle" checked={values.is_published} onChange={update} />Published on website</label>
    </fieldset>
    {error && <p role="alert" className="mt-5 text-red-700">{error}</p>}
    <div className="mt-6 flex flex-wrap gap-3"><button disabled={busy} className={primary}>{busy ? 'Saving…' : 'Save changes'}</button><button type="button" disabled={busy} onClick={onCancel} className={button}>Cancel</button></div>
  </form>
}

function ContentManager({ table }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [editor, setEditor] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)
  useEffect(() => {
    let active = true
    supabase.from(table).select('*').order('sort_order').order('id').then(({ data, error }) => {
      if (!active) return
      setRows(data || []); setError(error?.message || ''); setLoading(false)
    }).catch(error => { if (active) { setError(error.message); setLoading(false) } })
    return () => { active = false }
  }, [table, version])
  function reload() { setLoading(true); setVersion(value => value + 1) }
  async function remove() {
    setBusy(true); setError('')
    try {
      const { data, error } = await supabase.from(table).delete().eq('id', deleting.id).select('id')
      if (error) throw error
      if (!data?.length) throw new Error('Nothing was deleted. Check your admin access.')
      setDeleting(null); setMessage('Content deleted.'); reload()
    } catch (error) { setError(error.message) }
    finally { setBusy(false) }
  }
  return <>
    {message && <p role="status" className="mb-5 rounded-lg bg-jungle/10 p-4">{message}</p>}
    {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
    {editor ? <ContentEditor key={`${table}-${editor.row?.id || 'new'}`} table={table} row={editor.row} onBusy={setBusy} onCancel={() => { if (window.confirm('Discard unsaved edits?')) setEditor(null) }} onDone={message => { setEditor(null); setMessage(message); reload() }} /> : <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="mt-1 text-sm text-forest/70">Manage drafts and published content.</p></div><div className="flex gap-2"><button className={button} disabled={loading || busy} onClick={reload}>Refresh</button><button className={primary} disabled={busy} onClick={() => { setEditor({ row: null }); setMessage('') }}>Add {sections[table].singular}</button></div></div>
      {loading ? <p role="status" className="py-10">Loading content…</p> : !rows.length ? <p className="rounded-xl border border-sand bg-white p-8">No content yet. Add your first {sections[table].singular}.</p> : <div className="admin-bookings-table-wrap" role="region" aria-label={`${sections[table].label} table`} tabIndex={0}><table className="admin-bookings-table admin-content-table"><caption className="sr-only">{sections[table].label} and publishing details</caption><thead><tr><th scope="col">{table === 'reviews' ? 'Guest' : table === 'video_gallery' ? 'Video' : 'Stay'}</th><th scope="col">{table === 'staying_experiences' ? 'Price' : table === 'reviews' ? 'Review & rating' : 'Description'}</th><th scope="col">Status</th><th scope="col">Display order</th><th scope="col">Actions</th></tr></thead><tbody>{rows.map(row => <Fragment key={row.id}><tr><td><strong>{row.name || row.title}</strong>{table !== 'reviews' && <span>{row.id}</span>}</td><td>{table === 'staying_experiences' ? (() => { const prices = normalizeStayPrices(row); return <><strong>₹{prices.pricePerPerson} / person</strong><span>₹{prices.pricePerCouple} / couple</span></> })() : table === 'reviews' ? <><p className="admin-content-excerpt">{row.text}</p><span>{row.rating != null ? `${row.rating} / 5` : 'Not rated'}</span></> : <p className="admin-content-excerpt">{row.description || 'No description'}</p>}</td><td><span className={`admin-status ${row.is_published ? 'is-paid' : ''}`}>{row.is_published ? 'Published' : 'Draft'}</span></td><td>{row.sort_order}</td><td><div className="flex gap-2"><button disabled={busy} className={button} aria-label={`Edit ${row.name || row.title}`} onClick={() => { setEditor({ row }); setMessage('') }}>Edit</button><button disabled={busy} className={`${button} text-red-700`} aria-label={`Delete ${row.name || row.title}`} onClick={() => setDeleting(row)}>Delete</button></div></td></tr>{deleting?.id === row.id && <tr><td colSpan={5}><p>Delete “{row.name || row.title}”? This cannot be undone.</p><div className="mt-3 flex gap-2"><button disabled={busy} className={`${button} bg-red-700 text-white hover:bg-red-800`} onClick={remove}>{busy ? 'Deleting…' : 'Confirm delete'}</button><button disabled={busy} className={button} onClick={() => setDeleting(null)}>Keep content</button></div></td></tr>}</Fragment>)}</tbody></table></div>}
    </>}
  </>
}

const navigation = [
  { to: '/admin', label: 'Overview', icon: 'home', description: 'Your camp at a glance' },
  { to: '/admin/bookings', label: 'Bookings', icon: 'calendar', description: 'Reservations, guests and payments' },
  { to: '/admin/stays', label: 'Stays & packages', icon: 'campTent', description: 'Accommodation, pricing and inclusions' },
  { to: '/admin/videos', label: 'Video gallery', icon: 'play', description: 'Stories from your campsite' },
  { to: '/admin/reviews', label: 'Guest reviews', icon: 'chat', description: 'Guest feedback on your website' },
]

function AdminOverview() {
  const [counts, setCounts] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    Promise.all(['bookings', 'staying_experiences', 'video_gallery', 'reviews'].map(table => supabase.from(table).select('id', { count: 'exact', head: true }))).then(results => {
      if (!active) return
      if (results.some(result => result.error)) setError('Some totals could not be loaded. Open the relevant section to retry.')
      setCounts(results.map(result => result.error ? 'Unavailable' : result.count))
    }).catch(() => { if (active) setError('Unable to load workspace totals.') })
    return () => { active = false }
  }, [])
  return <section>
    {error && <p role="alert" className="my-5 text-red-700">{error}</p>}
    <div className="admin-stats">{['All booking attempts', 'Stay packages', 'Gallery videos', 'Guest reviews'].map((label, index) => <Link key={label} to={navigation[index + 1].to} className="admin-stat"><span>{label}</span><strong>{counts ? counts[index] : '…'}</strong><span>View details <Icon name="arrow" className="size-4" /></span></Link>)}</div>
    <div className="admin-overview-grid"><section className="admin-panel"><p className="admin-kicker">YOUR WORKSPACE</p><h2>Keep the camp running smoothly</h2><div className="admin-shortcuts">{navigation.slice(2).map(item => <Link key={item.to} to={item.to}><span className="admin-icon-tile"><Icon name={item.icon} /></span><span><strong>{item.label}</strong><small>{item.description}</small></span><Icon name="arrow" /></Link>)}</div></section><section className="admin-panel"><p className="admin-kicker">BOOKING WORKFLOW</p><h2>From payment to arrival</h2><ol className="admin-workflow"><li><span>01</span><div><strong>Check the payment</strong><p>Review the verified payment status in Bookings.</p></div></li><li><span>02</span><div><strong>Confirm availability</strong><p>Check your camp capacity before confirming a reservation.</p></div></li><li><span>03</span><div><strong>Prepare for your guests</strong><p>Review guest requests and keep internal notes with the booking.</p></div></li></ol></section></div>
  </section>
}

function AdminDashboard({ session, onLogout, busy }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [bookingRefresh, setBookingRefresh] = useState(0)
  const [bookingsLoading, setBookingsLoading] = useState(true)
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    try { const saved = Number(localStorage.getItem('admin-sidebar-width')); return saved >= 200 && saved <= 400 ? saved : 256 } catch { return 256 }
  })
  function resizeSidebar(width) {
    const next = Math.max(200, Math.min(400, width))
    setSidebarWidth(next)
    try { localStorage.setItem('admin-sidebar-width', String(next)) } catch { /* Storage may be unavailable. */ }
  }
  const current = pathname.startsWith('/admin/bookings/') ? { label: 'Booking details', description: 'Guest information, payment details and reservation management' } : navigation.find(item => item.to === pathname.replace(/\/+$/, ''))
  return <div className={`admin-shell ${collapsed ? 'admin-collapsed' : ''}`} style={{ '--admin-sidebar-width': `${sidebarWidth}px` }}>
    {open && <button className="admin-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside id="admin-navigation" className={`admin-sidebar ${open ? 'is-open' : ''}`}><div className="admin-sidebar-brand-row"><button className="admin-sidebar-close" aria-label={collapsed && !open ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => { if (open) setOpen(false); else setCollapsed(value => !value) }}><Icon name={collapsed && !open ? 'chevronRight' : 'chevronLeft'} /></button>
      <Link to="/admin" className="admin-brand" onClick={() => setOpen(false)}><img src={pawnaLogo} alt="Pawna Boating & Jungle River Camp" className="admin-brand-logo" /><small>CAMP MANAGEMENT</small></Link></div>
      <p className="admin-nav-label">WORKSPACE</p><nav aria-label="Admin navigation">{navigation.map(item => <NavLink key={item.to} to={item.to} aria-label={item.label} title={item.label} end={item.to === '/admin'} onClick={() => setOpen(false)}><Icon name={item.icon} /><span>{item.label}</span><Icon name="arrow" className="size-4 admin-nav-arrow" /></NavLink>)}</nav>
      <div className="admin-sidebar-bottom"><Link to="/" aria-label="View website" title="View website"><Icon name="compass" />View website<Icon name="arrow" className="size-4" /></Link><div className="admin-account"><span className="admin-avatar">{session.user.email?.charAt(0).toUpperCase() || 'A'}</span><div><strong>Administrator</strong><small>{session.user.email}</small></div></div><button disabled={busy} onClick={onLogout} aria-label="Sign out" title="Sign out"><Icon name="logout" />{busy ? 'Signing out…' : 'Sign out'}</button></div>
      {!collapsed && <div className="admin-sidebar-resize" role="separator" tabIndex={0} aria-label="Sidebar width" aria-orientation="vertical" aria-valuemin={200} aria-valuemax={400} aria-valuenow={sidebarWidth} aria-valuetext={`${sidebarWidth} pixels`} title="Drag to resize. Use arrow keys when focused." onPointerDown={event => { if (event.button !== 0) return; event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId) }} onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) resizeSidebar(event.clientX) }} onPointerUp={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId) }} onKeyDown={event => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) { event.preventDefault(); resizeSidebar(event.key === 'Home' ? 200 : event.key === 'End' ? 400 : sidebarWidth + (event.key === 'ArrowRight' ? 10 : -10)) } }} />}
    </aside>
    <div className="admin-workspace"><header className="admin-topbar"><div className="flex min-w-0 items-center gap-3"><button className="admin-menu" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="admin-navigation" onClick={() => setOpen(value => !value)}><Icon name={open ? 'close' : 'menu'} /></button><span>Camp management <span className="mx-2 text-slate-300">/</span> <strong>{current?.label || 'Page not found'}</strong></span></div><span className="admin-access"><Icon name="shield" className="size-4" />Admin workspace</span></header>
    <main id="admin-main" className="admin-main"><div className="admin-page-heading"><div><h1>{current?.label || 'Page not found'}</h1>{pathname.replace(/\/+$/, '') !== '/admin' && <p>{current?.description || 'This admin page does not exist.'}</p>}</div><div className="flex flex-wrap items-center gap-3">{current?.to === '/admin/bookings' && <button className="admin-refresh-button" disabled={bookingsLoading} aria-busy={bookingsLoading} onClick={() => { setBookingsLoading(true); setBookingRefresh(value => value + 1) }}>{bookingsLoading ? 'Refreshing…' : 'Refresh bookings'}</button>}<span className="admin-date"><Icon name="calendar" className="size-5" />{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}</span></div></div><Routes><Route index element={<AdminOverview />} /><Route path="bookings/:bookingId" element={<AdminBookingDetails key={pathname} />} /><Route path="bookings" element={<AdminBookings refreshVersion={bookingRefresh} onLoadingChange={setBookingsLoading} />} /><Route path="stays" element={<ContentManager key="stays" table="staying_experiences" />} /><Route path="videos" element={<ContentManager key="videos" table="video_gallery" />} /><Route path="reviews" element={<ContentManager key="reviews" table="reviews" />} /><Route path="content" element={<Navigate to="../stays" replace />} /><Route path="*" element={<div className="admin-panel"><Link className="admin-action" to="/admin">Back to overview</Link></div>} /></Routes></main><footer className="admin-footer">Pawna River Camping <span>Camp administration · India Standard Time</span></footer></div>
  </div>
}

export default function AdminPage() {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [access, setAccess] = useState({ userId: null, allowed: false, error: '' })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { setSession(session); setAuthReady(true) })
    return () => data.subscription.unsubscribe()
  }, [])
  const userId = session?.user.id
  useEffect(() => {
    if (!userId) return
    let active = true
    supabase.from('admin_users').select('user_id').eq('user_id', userId).maybeSingle().then(({ data, error }) => {
      if (active) setAccess({ userId, allowed: Boolean(data) && !error, error: error?.message || '' })
    }).catch(error => { if (active) setAccess({ userId, allowed: false, error: error.message }) })
    return () => { active = false }
  }, [userId])
  async function login(event) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) throw error
      setPassword('')
    } catch (error) { setError(error.message) }
    finally { setBusy(false) }
  }
  async function logout() {
    setBusy(true)
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setAccess({ userId: null, allowed: false, error: '' })
    } catch (error) { setError(error.message) }
    finally { setBusy(false) }
  }
  if (supabase && authReady && session && access.userId === userId && access.allowed) return <><a href="#admin-main" className="sr-only focus:not-sr-only">Skip to content</a>{error && <p role="alert" className="bg-red-50 p-4 text-red-700">{error}</p>}<AdminDashboard session={session} onLogout={logout} busy={busy} /></>
  return <div className="admin-auth min-h-screen bg-river-surface text-forest"><header className="border-b border-sand bg-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-8"><div><p className="text-xs font-semibold uppercase tracking-widest text-jungle">Pawna Boating & Jungle River Camp</p><h1 className="mt-1 font-display text-2xl sm:text-3xl">Camp admin</h1></div><div className="flex flex-wrap items-center gap-3"><Link to="/" className={button}>View website</Link>{session && <button className={button} disabled={busy} onClick={logout}>Sign out</button>}</div></div></header>
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      {error && <p role="alert" className="mb-5 text-red-700">{error}</p>}
      {!supabase ? <p>Configure the Supabase URL and publishable key to use the admin panel.</p> : !authReady ? <p role="status">Checking sign-in…</p> : !session ? <form onSubmit={login} className="mx-auto max-w-md rounded-2xl border border-sand bg-white p-6 sm:p-8"><h2 className="font-display text-2xl">Welcome back</h2><p className="mt-2 text-sm text-forest/70">Sign in with your approved admin account.</p><fieldset disabled={busy} className="mt-6 space-y-5"><label className="field-label">Email<input type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} /></label><label className="field-label">Password<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} /></label><button className={`${primary} w-full`}>{busy ? 'Signing in…' : 'Sign in'}</button></fieldset></form>
        : access.userId !== userId ? <p role="status">Checking admin access…</p> : !access.allowed ? <div className="rounded-xl border border-sand bg-white p-6"><h2 className="text-xl font-semibold">Admin access required</h2><p className="mt-3">Your account is signed in but does not have access to this panel. Ask the project owner to approve your account.</p>{access.error && <p role="alert" className="mt-3 text-red-700">Access check failed. Ensure the admin migration has been applied, then reload.</p>}</div> : <p role="status">Opening workspace…</p>}
    </main></div>
}

import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import DiscGameScene from './DiscGameScene'
import { navigation, bookingPhones } from '../utility/content'
import Icon from './Icon'
import Logo from './Logo'

const footerExperiences = [
  { label: 'Boating', to: '/experiences' },
  { label: 'Lakeside Camping', to: '/stays/camping' },
  { label: 'River Adventures', to: '/experiences' },
  { label: 'Bonfire & Music', to: '/experiences' },
  { label: 'Group Activities', to: '/experiences' },
]

export default function Layout({ children, path }) {
  const reducedMotion = useReducedMotion()
  const { hash } = useLocation()
  const [open, setOpen] = useState(false)
  const isHome = path === '/'
  const [scrolled, setScrolled] = useState(() => window.scrollY > 36)
  const transparentHeader = isHome && !scrolled && !open

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 36)
    window.addEventListener('scroll', updateScroll, { passive: true })
    return () => window.removeEventListener('scroll', updateScroll)
  }, [])

  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [hash, path, reducedMotion])

  function handleNavClick(item) {
    setOpen(false)
    if (item.path === '/#gallery' && isHome) {
      const target = document.getElementById('gallery')
      if (target) target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#FBF8F1] focus:p-4 focus:text-[#14251D]"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          transparentHeader
            ? 'bg-gradient-to-b from-[#14251D]/80 via-[#14251D]/35 to-transparent text-[#FBF8F1]'
            : 'border-b border-white/10 bg-[#14251D]/96 text-[#FBF8F1] backdrop-blur-md'
        }`}
      >
        <div className="page-width flex h-18 items-center justify-between gap-6 sm:h-20">
          <Logo />

          <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex xl:gap-9">
            {navigation.map(item => {
              const isActive = item.path.startsWith('/#')
                ? isHome && hash === item.path.slice(1)
                : item.path === '/experiences'
                  ? path === '/experiences' || path === '/experience'
                  : path === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => handleNavClick(item)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`nav-editorial-link ${isActive ? 'is-active' : ''}`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="hidden items-center gap-3 sm:flex">
            <Link to="/plan-your-visit" className="home-cta-gold text-xs sm:text-[13px]">
              Plan Your Escape
            </Link>
          </div>

          <button
            type="button"
            className="inline-flex size-11 items-center justify-center text-[#FBF8F1] lg:hidden"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(current => !current)}
          >
            <Icon name={open ? 'close' : 'menu'} className="size-6" />
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <Motion.nav
              initial={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
              transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              id="mobile-nav"
              aria-label="Mobile navigation"
              className="flex h-[calc(100dvh-4.5rem)] w-full flex-col overflow-y-auto bg-[#14251D] px-4 pb-8 pt-2 text-[#FBF8F1] sm:h-[calc(100dvh-5rem)] sm:px-8 lg:hidden"
            >
              {navigation.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => handleNavClick(item)}
                  className="border-b border-white/10 py-4 text-base font-medium text-[#FBF8F1]/90 transition-colors hover:text-[#F5A900]"
                >
                  {item.label}
                </Link>
              ))}

              <div className="mt-6">
                <Link
                  to="/plan-your-visit"
                  onClick={() => setOpen(false)}
                  className="home-cta-gold w-full justify-center"
                >
                  Plan Your Escape
                </Link>
              </div>

              <div className="mt-auto space-y-6 pt-10">
                <div>
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5A900]/90">
                    Direct enquiries
                  </h2>
                  <div className="mt-2 flex flex-col items-start">
                    {bookingPhones.map(number => (
                      <a
                        key={number}
                        href={`tel:+91${number}`}
                        className="inline-flex min-h-11 items-center gap-2.5 text-sm text-[#FBF8F1]/85 hover:text-[#F5A900]"
                      >
                        <Icon name="phone" className="size-4 text-[#F5A900]" />
                        {number}
                      </a>
                    ))}
                  </div>
                </div>
                <div>
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5A900]/90">
                    Location
                  </h2>
                  <address className="mt-2 text-sm not-italic leading-6 text-[#FBF8F1]/75">
                    Pawna Dam, Pawna Riverside, Yelse Gaon, Lonavala, Maharashtra
                  </address>
                </div>
              </div>
            </Motion.nav>
          )}
        </AnimatePresence>
      </header>

      {!isHome && <div aria-hidden="true" className="h-18 sm:h-20" />}

      <main id="main-content">{children}</main>

      {!isHome && path !== '/experiences' && path !== '/experience' && <DiscGameScene />}

      <footer className="border-t border-[#F5A900]/30 bg-[#14251D] text-[#FBF8F1]">
        <div className="page-width py-14 sm:py-16 lg:py-20">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_1fr_1.2fr] lg:gap-12">
            <div>
              <Logo />
              <p className="mt-5 max-w-xs text-sm leading-7 text-[#FBF8F1]/72">
                Pawna Boating &amp; Jungle River Camp. Serene lakeside stays, boating adventures and unhurried evenings by the water at Yelse, Pawna Lake.
              </p>
              <div className="mt-6 flex items-center gap-3" aria-label="Social links">
                {[
                  { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/pawna.boating.camping' },
                  { label: 'WhatsApp', icon: 'chat', href: 'https://wa.me/919975212123' },
                  { label: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/pawnaboatingcamping' },
                ].map(social => (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-10 items-center justify-center rounded-sm border border-white/15 text-[#FBF8F1]/80 transition-colors hover:border-[#F5A900] hover:text-[#F5A900]"
                  >
                    <Icon name={social.icon} className="size-4" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5A900]">
                Navigation
              </h2>
              <nav aria-label="Footer navigation" className="mt-5 flex flex-col items-start gap-1">
                {[
                  { path: '/', label: 'Home' },
                  { path: '/stays', label: 'Stay Options' },
                  { path: '/experiences', label: 'Experiences' },
                  { path: '/#gallery', label: 'Gallery' },
                  { path: '/video-gallery', label: 'Camp Films' },
                  { path: '/reviews', label: 'Guest Reviews' },
                  { path: '/plan-your-visit', label: 'Plan Your Visit' },
                ].map(item => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="inline-flex min-h-9 items-center text-sm text-[#FBF8F1]/78 transition-colors hover:text-[#F5A900]"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5A900]">
                Experiences
              </h2>
              <ul className="mt-5 flex flex-col items-start gap-1">
                {footerExperiences.map(item => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="inline-flex min-h-9 items-center text-sm text-[#FBF8F1]/78 transition-colors hover:text-[#F5A900]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5A900]">
                Contact &amp; Location
              </h2>
              <div className="mt-5 space-y-1">
                {bookingPhones.map(number => (
                  <a
                    key={number}
                    href={`tel:+91${number}`}
                    className="flex min-h-9 items-center gap-2.5 text-sm font-medium tabular-nums text-[#FBF8F1]/88 transition-colors hover:text-[#F5A900]"
                  >
                    <Icon name="phone" className="size-4 text-[#F5A900]/90" />
                    {number}
                  </a>
                ))}
                <a
                  href="https://wa.me/918282841919"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-9 items-center gap-2.5 text-sm text-[#FBF8F1]/78 transition-colors hover:text-[#F5A900]"
                >
                  <Icon name="chat" className="size-4 text-[#F5A900]/90" />
                  WhatsApp Enquiries
                </a>
              </div>
              <address className="mt-4 text-sm not-italic leading-6 text-[#FBF8F1]/68">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Pawna+Boating+Camping+Yelse"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#F5A900]"
                >
                  Pawna Dam, Pawna Riverside,<br />Yelse Gaon, Lonavala ↗
                </a>
              </address>
              <p className="mt-3 text-xs leading-5 text-[#FBF8F1]/55">
                Check-in 4:00 pm · Check-out 11:00 am
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-2 border-t border-white/10 pt-6 text-xs text-[#FBF8F1]/50 sm:flex-row">
            <p>© {new Date().getFullYear()} Pawna Boating &amp; Jungle River Camp. All rights reserved.</p>
            <p>Pawna Lake, Lonavala · Maharashtra</p>
          </div>
        </div>
      </footer>
    </>
  )
}

import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faBars, faBottleDroplet, faCow, faHeartPulse, faHouse, faRightFromBracket, faStethoscope,
  faStore, faTriangleExclamation, faUser, faWallet,
} from '@fortawesome/free-solid-svg-icons'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../store/AppStore'
import { Logo } from './Brand'
import { LanguageToggle } from './domain'
import { Icon } from './Icon'
import { Modal, cx } from './ui'

interface NavItem { to: string; key: string; icon: IconDefinition }

const NAV: NavItem[] = [
  { to: '/', key: 'dashboard', icon: faHouse },
  { to: '/animals', key: 'animals', icon: faCow },
  { to: '/health', key: 'health', icon: faHeartPulse },
  { to: '/production', key: 'production', icon: faBottleDroplet },
  { to: '/vets', key: 'vets', icon: faStethoscope },
  { to: '/market', key: 'market', icon: faStore },
  { to: '/finance', key: 'finance', icon: faWallet },
  { to: '/profile', key: 'profile', icon: faUser },
]
const MOBILE_MAIN = ['dashboard', 'animals', 'vets', 'market']

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])
  return online
}

export default function Layout() {
  const { t } = useTranslation()
  const { logout, toast, data } = useStore()
  const online = useOnline()
  const [moreOpen, setMoreOpen] = useState(false)
  const location = useLocation()

  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])

  const isActive = (to: string) => (to === '/' ? location.pathname === '/' : location.pathname.startsWith(to))
  const moreActive = !NAV.filter((n) => MOBILE_MAIN.includes(n.key)).some((n) => isActive(n.to))

  return (
    <div className="min-h-dvh bg-cream">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-forest-900 p-4 text-forest-100 lg:flex">
        <Logo light className="mb-8 px-2 pt-2" />
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) => cx(
                'flex min-h-11 items-center gap-3 rounded-full px-4 text-sm font-semibold transition-colors',
                isActive ? 'bg-lime-accent text-forest-950' : 'text-forest-100/80 hover:bg-white/5 hover:text-white',
              )}
            >
              <Icon icon={n.icon} className="text-[15px]" />
              {t(`nav.${n.key}`)}
            </NavLink>
          ))}
        </nav>
        <button onClick={logout} className="flex min-h-11 items-center gap-3 rounded-full px-4 text-sm font-semibold text-forest-100/80 transition-colors hover:bg-white/5 hover:text-white">
          <Icon icon={faRightFromBracket} className="text-[15px]" />
          {t('nav.logout')}
        </button>
      </aside>

      {/* Desktop top bar */}
      <header className="sticky top-0 z-20 hidden h-16 border-b border-stone-200/70 bg-cream/85 backdrop-blur-md lg:ml-64 lg:block">
        <div className="mx-auto flex h-full w-11/12 items-center justify-end gap-4">
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <span className="h-7 w-px bg-stone-200" aria-hidden />
          <NavLink to="/profile" className="flex items-center gap-3 rounded-full py-1 pl-1 pr-4 transition-colors hover:bg-white">
            <span className="grid size-9 shrink-0 aspect-square place-items-center rounded-full bg-lime-accent text-sm font-extrabold text-forest-950 ring-2 ring-white">{data.farmer.name[0]}</span>
            <span className="leading-tight">
              <span className="block text-sm font-bold text-stone-900">{data.farmer.farm}</span>
              <span className="block text-xs text-stone-600">{data.farmer.location}</span>
            </span>
          </NavLink>
        </div>
        </div>
      </header>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200/60 bg-cream/85 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <NavLink to="/profile" aria-label={t('nav.profile')} className="grid size-10 shrink-0 aspect-square place-items-center rounded-full bg-lime-accent text-sm font-extrabold text-forest-950">{data.farmer.name[0]}</NavLink>
        </div>
      </header>

      {!online && (
        <div className="sticky top-[61px] z-20 flex items-center gap-2 bg-amber-100 px-4 py-2 text-sm font-medium text-amber-900 lg:top-16 lg:ml-64">
          <Icon icon={faTriangleExclamation} /> {t('common.offline')}
        </div>
      )}

      <div className="lg:pl-64">
        <main key={location.pathname} className="animate-rise mx-auto max-w-6xl px-4 pb-32 pt-5 lg:w-11/12 lg:max-w-none lg:px-0 lg:pb-12 lg:pt-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-[26px] bg-forest-900 p-1.5 shadow-lift lg:hidden" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
        {NAV.filter((n) => MOBILE_MAIN.includes(n.key)).map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === '/'}
            className={({ isActive }) => cx(
              'flex min-h-14 flex-col items-center justify-center gap-1 rounded-[20px] text-[11px] font-semibold transition-colors',
              isActive ? 'bg-lime-accent text-forest-950' : 'text-forest-100/80',
            )}
          >
            <Icon icon={n.icon} className="text-lg" />
            {t(`nav.${n.key}`)}
          </NavLink>
        ))}
        <button
          onClick={() => setMoreOpen(true)}
          className={cx('flex min-h-14 flex-col items-center justify-center gap-1 rounded-[20px] text-[11px] font-semibold', moreActive ? 'bg-lime-accent text-forest-950' : 'text-forest-100/80')}
        >
          <Icon icon={faBars} className="text-lg" />
          {t('nav.more')}
        </button>
      </nav>

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title={t('nav.more')}>
        <div className="grid grid-cols-2 gap-3">
          {NAV.filter((n) => !MOBILE_MAIN.includes(n.key)).map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              onClick={() => setMoreOpen(false)}
              className={cx(
                'flex min-h-24 flex-col items-center justify-center gap-2 rounded-3xl border text-sm font-bold transition-colors',
                isActive(n.to) ? 'border-forest-600 bg-forest-50 text-forest-800' : 'border-stone-200 text-stone-700 hover:bg-stone-50',
              )}
            >
              <span className="grid size-11 place-items-center rounded-full bg-forest-100 text-forest-700 shrink-0 aspect-square"><Icon icon={n.icon} /></span>
              {t(`nav.${n.key}`)}
            </NavLink>
          ))}
          <button onClick={logout} className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-3xl border border-stone-200 text-sm font-bold text-stone-700 hover:bg-stone-50">
            <span className="grid size-11 place-items-center rounded-full bg-stone-100 text-stone-500 shrink-0 aspect-square"><Icon icon={faRightFromBracket} /></span>
            {t('nav.logout')}
          </button>
        </div>
      </Modal>

      {toast && (
        <div role="status" className="animate-rise fixed inset-x-0 bottom-28 z-[60] mx-auto flex w-fit max-w-[90vw] items-center gap-2 rounded-full bg-forest-950 px-5 py-3 text-sm font-semibold text-white shadow-lift lg:bottom-8">
          <span className="size-2 rounded-full bg-lime-accent" />
          {toast}
        </div>
      )}
    </div>
  )
}

import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { BookOpen, FlaskConical, History, LayoutDashboard, Microscope, Sprout, Wheat } from 'lucide-react'
import { apiConfig, isDemoMode } from '../../services/apiConfig.js'
import { useHealth } from '../../hooks/useHealth.js'
import Logo from '../Logo.jsx'

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/soil', label: 'Soil test', icon: Microscope },
  { to: '/recommend', label: 'Recommend', icon: Sprout },
  { to: '/history', label: 'History', icon: History },
  { to: '/crops', label: 'Crops', icon: Wheat },
  { to: '/guide', label: 'Soil guide', icon: BookOpen },
]

function ServiceStatus({ compact }) {
  const health = useHealth()
  const view = {
    demo: { dot: 'bg-turmeric', title: 'Demo mode', text: 'Results are estimates, not a trained model.' },
    checking: { dot: 'bg-turmeric animate-pulse', title: 'Connecting…', text: 'Checking the prediction server.' },
    online: { dot: 'bg-shoot', title: 'Model connected', text: health.info ? `${health.info.model}, ${health.info.classes} crops` : 'Predictions come from the trained model.' },
    offline: { dot: 'bg-red-400', title: 'Server offline', text: 'Cannot reach the prediction server. Predictions will fail until it is running.' },
  }[health.state]
  return (
    <div role="status" className={`flex items-center gap-2.5 rounded-xl ${compact ? 'bg-white/10 px-3 py-1.5 text-xs' : 'bg-white/5 p-3.5 text-sm'}`} title={isDemoMode ? 'No backend URL is set' : apiConfig.baseUrl}>
      <span className={`size-2.5 shrink-0 rounded-full ${view.dot}`} />
      <div>
        <p className="font-semibold text-white">{view.title}</p>
        {!compact && <p className="mt-0.5 text-xs leading-relaxed text-white/65">{view.text}</p>}
      </div>
    </div>
  )
}

export default function AppShell() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const item = NAV.find((n) => n.to === pathname)
    document.title = `${item?.label ?? (pathname.startsWith('/report/') ? 'Report' : 'Page not found')} | KhetWise`
  }, [pathname])

  return (
    <div className="min-h-dvh lg:pl-64 print:pl-0">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus() }} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>

      <aside className="no-print fixed inset-y-0 left-0 hidden w-64 flex-col bg-paddy-900 p-5 lg:flex">
        <Logo />
        <nav aria-label="Main" className="mt-9 flex flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium transition ${isActive ? 'bg-shoot text-paddy-950' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
              <Icon className="size-5" aria-hidden /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto"><ServiceStatus /></div>
      </aside>

      <header className="no-print sticky top-0 z-30 flex items-center justify-between bg-paddy-900 px-4 py-3 lg:hidden">
        <Logo />
        <ServiceStatus compact />
      </header>

      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-28 pt-6 outline-none sm:px-8 lg:pb-14 lg:pt-10">
        <div key={pathname} className="animate-rise"><Outlet /></div>
        <footer className="no-print mt-14 flex items-start gap-2 border-t border-line pt-5 text-xs leading-relaxed text-muted">
          <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>Data mining course project. Recommendations support a decision and do not replace a soil lab report or local agricultural advice.</p>
        </footer>
      </main>

      <nav aria-label="Main" className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-1 px-0.5 py-2.5 text-[11px] font-medium ${isActive ? 'text-leaf-700' : 'text-muted'}`}>
            {({ isActive }) => (<>
              <span className={`rounded-full px-3 py-1 transition ${isActive ? 'bg-leaf-100' : ''}`}><Icon className="size-5" aria-hidden /></span>
              {label}
            </>)}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

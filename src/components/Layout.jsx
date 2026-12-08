import { useState, useEffect } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  FiHome, FiBook, FiFileText, FiEdit3, FiBookOpen, FiSearch, FiMenu, FiX,
  FiLock, FiChevronDown, FiChevronRight,
  FiBarChart2, FiTarget, FiCalendar, FiClock, FiAward, FiPieChart, FiTrendingUp,
  FiActivity, FiBookmark, FiLogOut, FiShield, FiCommand,
} from 'react-icons/fi'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import ThemeSelector from './ThemeSelector'

/* ── Nav config ─────────────────────────────────────────────── */
const mainNav = [
  { to: '/',        icon: FiHome,     label: 'Dashboard',     kbd: 'G D' },
  { to: '/materi',  icon: FiBook,     label: 'Materi Kuliah', countKey: 'materials' },
  { to: '/tugas',   icon: FiFileText, label: 'Tugas',         countKey: 'assignments', urgent: true },
  { to: '/catatan', icon: FiEdit3,    label: 'Catatan',       countKey: 'notes' },
  { to: '/literasi',icon: FiBookOpen, label: 'Literasi',      countKey: 'literature' },
]

const trackerNav = [
  { to: '/jadwal',               icon: FiClock,     label: 'Jadwal Harian' },
  { to: '/reading',              icon: FiBarChart2, label: 'Reading Tracker', dot: true },
  { to: '/reading/books',        icon: FiBookmark,  label: 'My Books & Goals' },
  { to: '/reading/journal',      icon: FiEdit3,     label: 'Journal & Reports' },
]

/* ── Sidebar NavItem ────────────────────────────────────────── */
function SideNavItem({ to, icon: Icon, label, kbd, count, urgent, dot, exact = false }) {
  return (
    <NavLink
      to={to} end={exact}
      style={{ textDecoration: 'none' }}
      className={({ isActive }) => isActive ? 'sk-nav-active' : ''}
    >
      {({ isActive }) => (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '5px 8px', borderRadius: 6, cursor: 'pointer',
          backgroundColor: isActive ? 'var(--bg-active)' : 'transparent',
          transition: 'background-color var(--transition)',
          color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
        }}
          onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'var(--bg-hover)' }}
          onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent' }}
        >
          <Icon size={16} style={{ flexShrink: 0, opacity: isActive ? 1 : 0.8 }} />
          <span style={{ flex: 1, fontSize: 13.5, fontWeight: isActive ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {label}
          </span>
          {/* Count badge */}
          {count !== undefined && count > 0 && (
            <span style={{
              fontSize: 11, fontWeight: 600, minWidth: 18, height: 18, padding: '0 5px',
              borderRadius: 99, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              backgroundColor: urgent ? 'var(--danger)' : 'var(--bg-active)',
              color: urgent ? '#fff' : 'var(--text-secondary)',
              flexShrink: 0,
            }}>{count}</span>
          )}
          {/* Keyboard shortcut */}
          {kbd && !count && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>{kbd}</span>
          )}
          {/* Green dot */}
          {dot && (
            <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: 'var(--success)', flexShrink: 0, boxShadow: '0 0 6px var(--success)' }} />
          )}
        </div>
      )}
    </NavLink>
  )
}

/* ── Section label ──────────────────────────────────────────── */
function NavSection({ title, children, defaultOpen = true, isActive }) {
  const [open, setOpen] = useState(defaultOpen || isActive)
  useEffect(() => { if (isActive) setOpen(true) }, [isActive])
  return (
    <div>
      <button onClick={() => setOpen(o => !o)} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        width: '100%', padding: '4px 8px 6px', background: 'none', border: 'none',
        cursor: 'pointer', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em',
        textTransform: 'uppercase', color: 'var(--text-muted)',
      }}>
        <span>{title}</span>
        {open ? <FiChevronDown size={10} /> : <FiChevronRight size={10} />}
      </button>
      {open && <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>{children}</div>}
    </div>
  )
}

/* ── Admin badge ────────────────────────────────────────────── */
function AdminBadge({ onLogout }) {
  return (
    <div style={{
      margin: '0 4px 8px', padding: '8px 10px', borderRadius: 6,
      backgroundColor: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.2)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <FiShield size={12} style={{ color: 'var(--danger)' }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--danger)' }}>Admin Mode</span>
      </div>
      <button onClick={onLogout} style={{
        fontSize: 11, color: 'var(--danger)', background: 'none', border: 'none',
        cursor: 'pointer', padding: '2px 6px', borderRadius: 4,
        fontFamily: 'var(--font-mono)',
      }}>exit</button>
    </div>
  )
}

/* ── Sidebar ────────────────────────────────────────────────── */
function SidebarInner({ onClose, stats }) {
  const location = useLocation()
  const navigate = useNavigate()
  const isReading = location.pathname.startsWith('/reading')
  const isTracker = location.pathname === '/jadwal' || isReading
  const { isAdmin, logout } = useAuth()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div style={{
      width: 'var(--sidebar-width)', height: '100%',
      display: 'flex', flexDirection: 'column',
      backgroundColor: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      {/* Brand bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 0,
        padding: '0 16px', height: 48, flexShrink: 0,
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{
          width: 24, height: 24, borderRadius: 4, flexShrink: 0,
          background: 'linear-gradient(135deg,#3fb950,#2ea043)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 800, color: '#fff', marginRight: 8,
        }}>SK</div>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginRight: 4 }}>salaskuliah</span>
        <span style={{ color: 'var(--text-muted)', fontSize: 14, margin: '0 4px' }}>/</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent)' }}>academic-hub</span>
        <span style={{
          marginLeft: 8, fontSize: 11, padding: '1px 6px', borderRadius: 99,
          border: '1px solid var(--border)', color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)',
        }}>main</span>
        {onClose && (
          <button onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}>
            <FiX size={16} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <NavSection title="Navigation" defaultOpen isActive={!isTracker}>
          {mainNav.map(({ to, icon, label, kbd, countKey, urgent }) => (
            <SideNavItem key={to} to={to} icon={icon} label={label} kbd={kbd}
              count={countKey && stats ? stats[countKey] : undefined}
              urgent={urgent} exact={to === '/'} />
          ))}
        </NavSection>

        <div style={{ height: 1, background: 'var(--border)', margin: '0 2px' }} />

        <NavSection title="Jadwal & Tracker" defaultOpen={isTracker} isActive={isTracker}>
          {trackerNav.map(({ to, icon, label, dot }) => (
            <SideNavItem key={to} to={to} icon={icon} label={label} dot={dot} exact={to === '/reading'} />
          ))}
        </NavSection>
      </nav>

      {/* Admin */}
      {isAdmin && <AdminBadge onLogout={handleLogout} />}

      {/* Footer */}
      <div style={{ borderTop: '1px solid var(--border)', padding: '8px' }}>
        {!isAdmin && <SideNavItem to="/admin" icon={FiLock} label="Admin Login" />}
        <ThemeSelector />
      </div>
    </div>
  )
}

/* ── Topbar (GitHub-style) ──────────────────────────────────── */
function Topbar({ onMenuClick, onSearchClick }) {
  const { isAdmin } = useAuth()
  const location = useLocation()

  // Derive page label
  const pageLabel = (() => {
    if (location.pathname === '/') return null
    if (location.pathname === '/materi') return 'materi-kuliah'
    if (location.pathname === '/tugas') return 'daftar-tugas'
    if (location.pathname === '/catatan') return 'catatan-akademik'
    if (location.pathname === '/literasi') return 'literasi-jurnal'
    if (location.pathname === '/search') return 'pencarian'
    if (location.pathname === '/jadwal') return 'jadwal-harian'
    if (location.pathname.startsWith('/reading')) return 'reading-tracker'
    if (location.pathname === '/admin') return 'admin'
    return null
  })()

  return (
    <div style={{
      height: 48, flexShrink: 0, display: 'flex', alignItems: 'center',
      padding: '0 16px', gap: 12,
      backgroundColor: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border)',
    }}>
      {/* Mobile hamburger */}
      <button className="flex md:hidden" onClick={onMenuClick}
        style={{ color: 'var(--text-primary)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', marginRight: 4 }}>
        <FiMenu size={20} />
      </button>

      {/* Breadcrumb — desktop */}
      <div className="hidden md:flex" style={{ alignItems: 'center', gap: 4, fontSize: 14 }}>
        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>salaskuliah</span>
        {pageLabel && <>
          <span style={{ color: 'var(--text-muted)' }}>/</span>
          <span style={{ fontWeight: 600, color: 'var(--accent)' }}>{pageLabel}</span>
        </>}
        <span style={{ marginLeft: 6, fontSize: 11, padding: '1px 6px', borderRadius: 99, border: '1px solid var(--border)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>main</span>
      </div>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Search */}
      <button onClick={onSearchClick} style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '0 12px', height: 30, borderRadius: 6,
        backgroundColor: 'var(--bg-base)', border: '1px solid var(--border)',
        color: 'var(--text-muted)', fontSize: 13, cursor: 'pointer',
        minWidth: 220, transition: 'border-color var(--transition)',
      }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-strong)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
      >
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>❯</span>
        <span style={{ flex: 1, textAlign: 'left' }}>Type / or ⌘K to jump...</span>
        <kbd style={{ fontSize: 11, padding: '1px 5px', borderRadius: 4, border: '1px solid var(--border)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', backgroundColor: 'var(--bg-card)' }}>⌘K</kbd>
      </button>

      {/* New button */}
      <NavLink to="/catatan" style={{ textDecoration: 'none' }}>
        <button style={{
          display: 'flex', alignItems: 'center', gap: 5,
          height: 30, padding: '0 12px', borderRadius: 6,
          backgroundColor: 'var(--accent)', color: '#fff',
          border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
        }}>+ New</button>
      </NavLink>

      {/* Admin indicator */}
      {isAdmin && (
        <span style={{
          fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 99,
          backgroundColor: 'rgba(248,81,73,0.1)', color: 'var(--danger)',
          border: '1px solid rgba(248,81,73,0.25)', fontFamily: 'var(--font-mono)',
        }}>⬤ admin_mode</span>
      )}
    </div>
  )
}

/* ── Root Layout ────────────────────────────────────────────── */
export default function Layout({ children, stats }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => { setSidebarOpen(false) }, [location.pathname])

  // Keyboard shortcut ⌘K / Ctrl+K → go to search
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        navigate('/search')
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate])

  return (
    <div style={{ display: 'flex', height: '100dvh', overflow: 'hidden', backgroundColor: 'var(--bg-base)' }}>
      {/* Desktop sidebar */}
      <div className="hidden md:flex" style={{ flexShrink: 0, height: '100%' }}>
        <SidebarInner stats={stats} />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="md:hidden" style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex' }}
          onClick={() => setSidebarOpen(false)}>
          <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.65)' }} />
          <div style={{ position: 'relative', zIndex: 51, height: '100%' }} onClick={e => e.stopPropagation()}>
            <SidebarInner stats={stats} onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        <Topbar onMenuClick={() => setSidebarOpen(true)} onSearchClick={() => navigate('/search')} />
        <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 24px 48px' }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

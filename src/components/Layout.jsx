import { useState, useEffect } from 'react'
import { NavLink, useLocation, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard, FolderGit2, GitPullRequest, FileCode2, BookMarked,
  Search, CalendarDays, Activity, Menu, X, Shield, Plus, Terminal,
  ChevronDown, ChevronRight, LogOut, BarChart2, Bookmark, TrendingUp,
  Target, Calendar, Edit3, PieChart, Award, PanelLeftClose, PanelLeftOpen,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

/* ─── Nav config (lengkap seperti sebelumnya) ────────────────── */
const akademikNav = [
  { to: '/',         icon: LayoutDashboard, label: 'Dashboard',     kbd: 'G D' },
  { to: '/materi',   icon: FolderGit2,      label: 'Materi Kuliah', countKey: 'materials' },
  { to: '/tugas',    icon: GitPullRequest,  label: 'Tugas',         countKey: 'assignments', urgent: true, iconColor: '#d29922' },
  { to: '/catatan',  icon: FileCode2,       label: 'Catatan',       countKey: 'notes' },
  { to: '/literasi', icon: BookMarked,      label: 'Literasi',      countKey: 'literature' },
  { to: '/search',   icon: Search,          label: 'Pencarian' },
]

const jadwalNav = [
  { to: '/jadwal', icon: CalendarDays, label: 'Jadwal Harian' },
]

const readingNav = [
  { to: '/reading',              icon: BarChart2,  label: 'Reading Tracker', dot: true, iconColor: '#3fb950', exact: true },
  { to: '/reading/books',        icon: Bookmark,   label: 'My Books',        sub: true },
  { to: '/reading/activity',     icon: Activity,   label: 'Activity',        sub: true },
  { to: '/reading/goals',        icon: Target,     label: 'Goals',           sub: true },
  { to: '/reading/calendar',     icon: Calendar,   label: 'Kalender',        sub: true },
  { to: '/reading/journal',      icon: Edit3,      label: 'Journal',         sub: true },
  { to: '/reading/categories',   icon: PieChart,   label: 'Kategori',        sub: true },
  { to: '/reading/achievements', icon: Award,      label: 'Achievements',    sub: true },
  { to: '/reading/reports',      icon: TrendingUp, label: 'Reports',         sub: true },
]

/* ─── Single nav item ─────────────────────────────────────────── */
function SideNavItem({ to, icon: Icon, label, kbd, countVal, urgent, iconColor, dot, sub, exact = false }) {
  return (
    <NavLink to={to} end={exact} style={{ textDecoration: 'none' }}>
      {({ isActive }) => (
        <div
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: sub ? '5px 10px 5px 32px' : '7px 10px',
            borderRadius: 6, cursor: 'pointer', transition: 'all 0.15s',
            backgroundColor: isActive ? 'rgba(79,142,247,0.14)' : 'transparent',
            border: isActive ? '1px solid rgba(79,142,247,0.2)' : '1px solid transparent',
            color: isActive ? '#c8d8f0' : '#5a7a9e',
            fontSize: sub ? 11 : 12,
          }}
          onMouseEnter={e => { if (!isActive) { e.currentTarget.style.backgroundColor = 'rgba(79,142,247,0.08)'; e.currentTarget.style.color = '#8aacdb' } }}
          onMouseLeave={e => { if (!isActive) { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#5a7a9e' } }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            {Icon && (
              <Icon size={sub ? 13 : 15} style={{
                flexShrink: 0,
                color: isActive ? '#4f8ef7' : (iconColor || 'currentColor'),
              }} />
            )}
            <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: isActive ? 600 : 400 }}>{label}</span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            {kbd && !countVal && (
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#364e6a' }}>{kbd}</span>
            )}
            {countVal !== undefined && countVal > 0 && (
              <span style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 600,
                padding: '0px 5px', borderRadius: 99, minWidth: 18, textAlign: 'center',
                backgroundColor: urgent ? 'rgba(251,191,36,0.15)' : 'rgba(79,142,247,0.1)',
                color: urgent ? '#fbbf24' : '#7b92b2',
                border: urgent ? '1px solid rgba(251,191,36,0.3)' : '1px solid rgba(79,142,247,0.2)',
              }}>{countVal}</span>
            )}
            {dot && <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#34d399', flexShrink: 0 }} />}
          </span>
        </div>
      )}
    </NavLink>
  )
}

/* ─── Collapsible section ─────────────────────────────────────── */
function NavSection({ title, children, defaultOpen = true, accentColor, isActive }) {
  const [open, setOpen] = useState(defaultOpen || isActive)
  useEffect(() => { if (isActive) setOpen(true) }, [isActive])
  return (
    <div>
      <button onClick={() => setOpen(o => !o)} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        width: '100%', padding: '2px 8px 6px', background: 'none', border: 'none',
        cursor: 'pointer', fontFamily: 'JetBrains Mono, monospace',
        fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
        color: isActive && accentColor ? accentColor : '#364e6a',
      }}>
        {title}
        {open ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
      </button>
      {open && <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>{children}</div>}
    </div>
  )
}

/* ─── Sidebar inner ───────────────────────────────────────────── */
function SidebarInner({ onClose, collapsed, onCollapse, stats }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAdmin, logout } = useAuth()
  const isReading = location.pathname.startsWith('/reading')
  const isJadwal = location.pathname === '/jadwal'

  const handleLogout = () => { logout(); navigate('/') }

  if (collapsed) {
    return (
      <div style={{
        width: 48, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center',
        backgroundColor: '#0b1526', borderRight: '1px solid rgba(255,255,255,0.06)', padding: '12px 0',
      }}>
        <button onClick={onCollapse} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5a7a9e', display: 'flex', padding: 8, borderRadius: 6 }}
          onMouseEnter={e => { e.currentTarget.style.color = '#c8d8f0' }}
          onMouseLeave={e => { e.currentTarget.style.color = '#5a7a9e' }}>
          <PanelLeftOpen size={18} />
        </button>
      </div>
    )
  }

  return (
    <div style={{
      width: 240, height: '100%', display: 'flex', flexDirection: 'column',
      backgroundColor: '#0b1526', borderRight: '1px solid rgba(255,255,255,0.06)',
      fontFamily: 'Inter, sans-serif',
    }}>
      {/* Mobile close */}
      {onClose && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#364e6a' }}>NAVIGATION</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5a7a9e', display: 'flex', padding: 4 }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <NavSection title="Akademik" defaultOpen isActive={!isReading && !isJadwal}>
          {akademikNav.map(({ to, icon, label, kbd, countKey, urgent, iconColor }) => (
            <SideNavItem key={to} to={to} icon={icon} label={label} kbd={kbd}
              countVal={countKey && stats ? stats[countKey] : undefined}
              urgent={urgent} iconColor={iconColor} exact={to === '/'} />
          ))}
        </NavSection>

        <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '0 4px' }} />

        <NavSection title="Jadwal & Tracker" defaultOpen={isJadwal} isActive={isJadwal}>
          {jadwalNav.map(({ to, icon, label }) => (
            <SideNavItem key={to} to={to} icon={icon} label={label} />
          ))}
        </NavSection>

        <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '0 4px' }} />

        <NavSection title="Reading Tracker" defaultOpen={isReading} isActive={isReading} accentColor="#34d399">
          {readingNav.map(({ to, icon, label, dot, sub, iconColor, exact }) => (
            <SideNavItem key={to} to={to} icon={icon} label={label} dot={dot} sub={sub} iconColor={iconColor} exact={exact} />
          ))}
        </NavSection>
      </nav>

      {/* Admin */}
      {isAdmin && (
        <div style={{ padding: '0 10px 8px' }}>
          <div style={{
            padding: '8px 10px', borderRadius: 6,
            backgroundColor: 'rgba(79,142,247,0.08)', border: '1px solid rgba(79,142,247,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Shield size={13} style={{ color: '#4f8ef7' }} />
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#c8d8f0' }}>Admin Mode</span>
            </div>
            <button onClick={handleLogout} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#f87171', background: 'none', border: 'none', cursor: 'pointer' }}>exit</button>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '8px 10px' }}>
        {!isAdmin && <SideNavItem to="/admin" icon={Shield} label="Admin Login" />}
        {/* Desktop collapse button */}
        {onCollapse && (
          <button onClick={onCollapse} style={{
            display: 'flex', alignItems: 'center', gap: 8, width: '100%',
            padding: '7px 10px', borderRadius: 6, background: 'none', border: 'none',
            cursor: 'pointer', color: '#364e6a', fontSize: 12, transition: 'color 0.15s',
            fontFamily: 'Inter, sans-serif',
          }}
            onMouseEnter={e => e.currentTarget.style.color = '#5a7a9e'}
            onMouseLeave={e => e.currentTarget.style.color = '#364e6a'}
          >
            <PanelLeftClose size={14} />
            <span>Tutup sidebar</span>
          </button>
        )}
      </div>
    </div>
  )
}

/* ─── Top command bar ─────────────────────────────────────────── */
function TopBar({ onMenuOpen, onSidebarToggle, sidebarCollapsed }) {
  const navigate = useNavigate()
  const { isAdmin } = useAuth()

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); navigate('/search') }
      if (e.key === '/' && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) { e.preventDefault(); navigate('/search') }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate])

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 40,
      backgroundColor: 'rgba(7,13,24,0.95)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      padding: '0 16px', height: 49,
      display: 'flex', alignItems: 'center', gap: 12,
    }}>
      {/* Mobile hamburger */}
      <button className="lg:hidden" onClick={onMenuOpen} style={{
        padding: 6, borderRadius: 6, border: '1px solid rgba(255,255,255,0.08)',
        color: '#5a7a9e', background: 'none', cursor: 'pointer', display: 'flex',
      }}>
        <Menu size={16} />
      </button>

      {/* Desktop collapse toggle */}
      <button className="hidden lg:flex" onClick={onSidebarToggle} style={{
        padding: 6, borderRadius: 6, border: '1px solid rgba(255,255,255,0.08)',
        color: '#5a7a9e', background: 'none', cursor: 'pointer', display: 'flex',
        transition: 'color 0.15s, border-color 0.15s',
      }}
        onMouseEnter={e => { e.currentTarget.style.color = '#c8d8f0'; e.currentTarget.style.borderColor = 'rgba(79,142,247,0.4)' }}
        onMouseLeave={e => { e.currentTarget.style.color = '#5a7a9e'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)' }}
        title={sidebarCollapsed ? 'Buka sidebar' : 'Tutup sidebar'}
      >
        {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
      </button>

      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
        <div style={{
          width: 24, height: 24, borderRadius: 4,
          background: 'linear-gradient(135deg, #4f8ef7, #6366f1)',
          fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          color: '#fff',
        }}>SK</div>
        <span style={{ color: '#5a7a9e' }} className="hidden sm:inline">salaskuliah</span>
        <span style={{ color: '#364e6a' }} className="hidden sm:inline">/</span>
        <span style={{ fontWeight: 600, color: '#c8d8f0' }}>academic-hub</span>
        <span style={{ padding: '1px 7px', borderRadius: 99, border: '1px solid rgba(255,255,255,0.08)', fontSize: 10, color: '#5a7a9e' }}>main</span>
      </div>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Search */}
      <button onClick={() => navigate('/search')} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        padding: '5px 12px', borderRadius: 6, width: 300,
        backgroundColor: '#0f1f35', border: '1px solid rgba(255,255,255,0.08)',
        color: '#5a7a9e', fontSize: 12, cursor: 'pointer',
        fontFamily: 'JetBrains Mono, monospace', transition: 'border-color 0.15s',
      }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(79,142,247,0.4)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Terminal size={13} style={{ color: '#4f8ef7' }} />
          <span>Type <kbd style={{ color: '#c8d8f0', fontFamily: 'inherit' }}>/</kbd> or <kbd style={{ color: '#c8d8f0', fontFamily: 'inherit' }}>⌘K</kbd> to jump...</span>
        </span>
        <span style={{ fontSize: 10, padding: '1px 5px', borderRadius: 4, backgroundColor: '#0b1526', border: '1px solid rgba(255,255,255,0.08)', color: '#5a7a9e' }}>⌘K</span>
      </button>

      {/* New + admin */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Link to="/catatan" style={{ textDecoration: 'none' }}>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '5px 12px', borderRadius: 6,
            backgroundColor: '#4f8ef7', color: '#fff',
            border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
            transition: 'background-color 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#6fa3f8'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#4f8ef7'}
          >
            <Plus size={14} />
            <span className="hidden sm:inline">New</span>
          </button>
        </Link>
        {isAdmin && (
          <div className="hidden md:flex" style={{
            alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 6,
            backgroundColor: '#0f1f35', border: '1px solid rgba(255,255,255,0.08)',
            fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#4f8ef7',
          }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#34d399' }} />
            admin_mode
          </div>
        )}
      </div>
    </header>
  )
}

/* ─── Root Layout ─────────────────────────────────────────────── */
export default function Layout({ children, stats }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sk-sidebar-collapsed') === '1')
  const location = useLocation()

  useEffect(() => { setMobileOpen(false) }, [location.pathname])
  useEffect(() => { localStorage.setItem('sk-sidebar-collapsed', collapsed ? '1' : '0') }, [collapsed])

  return (
    <div style={{ backgroundColor: '#070d18', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopBar
        onMenuOpen={() => setMobileOpen(true)}
        onSidebarToggle={() => setCollapsed(c => !c)}
        sidebarCollapsed={collapsed}
      />

      <div style={{ flex: 1, display: 'flex' }}>

        {/* Mobile overlay */}
        {mobileOpen && (
          <>
            <div
              className="lg:hidden"
              style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 40 }}
              onClick={() => setMobileOpen(false)}
            />
            <aside className="lg:hidden" style={{ position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50 }}>
              <SidebarInner stats={stats} onClose={() => setMobileOpen(false)} />
            </aside>
          </>
        )}

        {/* Desktop sidebar */}
        <aside
          className="hidden lg:block"
          style={{ position: 'sticky', top: 49, height: 'calc(100vh - 49px)', flexShrink: 0, overflowY: 'auto', transition: 'width 0.2s' }}
        >
          <SidebarInner
            stats={stats}
            collapsed={collapsed}
            onCollapse={() => setCollapsed(c => !c)}
          />
        </aside>

        {/* Main */}
        <main style={{ flex: 1, minWidth: 0, padding: '28px 32px 64px', overflowX: 'hidden' }}>
          {children}
        </main>
      </div>
    </div>
  )
}

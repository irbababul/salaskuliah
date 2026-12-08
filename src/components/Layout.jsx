import { useState, useEffect } from 'react'
import { NavLink, useLocation, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard, FolderGit2, GitPullRequest, FileCode2, BookMarked,
  CalendarDays, Activity, Menu, X, Shield, Plus, Terminal,
  ChevronDown, ChevronRight, LogOut,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'

/* ─── Nav data ───────────────────────────────────────────────── */
const akademikNav = [
  { to: '/',         icon: LayoutDashboard, label: 'Dashboard',    kbd: 'G D' },
  { to: '/materi',   icon: FolderGit2,      label: 'Materi Kuliah', countKey: 'materials',   countColor: '#e6edf3' },
  { to: '/tugas',    icon: GitPullRequest,  label: 'Tugas',         countKey: 'assignments', countColor: '#d29922', urgent: true, iconColor: '#d29922' },
  { to: '/catatan',  icon: FileCode2,       label: 'Catatan',       countKey: 'notes',       countColor: '#8b949e' },
  { to: '/literasi', icon: BookMarked,      label: 'Literasi',      countKey: 'literature',  countColor: '#8b949e' },
]

const trackerNav = [
  { to: '/jadwal',          icon: CalendarDays, label: 'Jadwal Harian' },
  { to: '/reading',         icon: Activity,     label: 'Reading Tracker', dot: true, iconColor: '#3fb950' },
  { to: '/reading/books',   icon: null,         label: 'My Books & Goals',   sub: true },
  { to: '/reading/journal', icon: null,         label: 'Journal & Reports',  sub: true },
]

/* ─── Single nav item ────────────────────────────────────────── */
function SideNavItem({ to, icon: Icon, label, kbd, countVal, countColor, urgent, iconColor, dot, sub, exact = false }) {
  return (
    <NavLink to={to} end={exact} style={{ textDecoration: 'none' }}>
      {({ isActive }) => (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: sub ? '6px 10px 6px 36px' : '8px 10px',
          borderRadius: 6,
          backgroundColor: isActive ? '#161b22' : 'transparent',
          border: isActive ? '1px solid #30363d' : '1px solid transparent',
          color: isActive ? '#e6edf3' : '#8b949e',
          cursor: 'pointer', transition: 'all 0.15s',
          fontSize: sub ? 11 : 12,
        }}
          onMouseEnter={e => { if (!isActive) { e.currentTarget.style.backgroundColor = 'rgba(22,27,34,0.6)'; e.currentTarget.style.color = '#e6edf3' } }}
          onMouseLeave={e => { if (!isActive) { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#8b949e' } }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {Icon && <Icon size={16} style={{ flexShrink: 0, color: isActive ? '#58a6ff' : (iconColor || 'currentColor') }} />}
            <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: isActive ? 500 : 400 }}>{label}</span>
          </span>
          {/* Right side: kbd / count / dot */}
          {kbd && !countVal && (
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#484f58' }}>{kbd}</span>
          )}
          {countVal !== undefined && countVal > 0 && (
            <span style={{
              fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 600,
              padding: '1px 6px', borderRadius: 99,
              backgroundColor: urgent ? 'rgba(210,153,34,0.15)' : '#161b22',
              color: countColor || '#8b949e',
              border: urgent ? '1px solid rgba(210,153,34,0.3)' : '1px solid #30363d',
            }}>{countVal}</span>
          )}
          {dot && (
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#3fb950', flexShrink: 0 }} />
          )}
        </div>
      )}
    </NavLink>
  )
}

/* ─── Sidebar inner ──────────────────────────────────────────── */
function SidebarInner({ onClose, stats }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAdmin, logout } = useAuth()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div style={{
      width: 240, height: '100%', display: 'flex', flexDirection: 'column',
      backgroundColor: '#161b22',
      borderRight: '1px solid #30363d',
      fontFamily: 'Inter, sans-serif',
    }}>
      {/* Mobile header */}
      {onClose && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #30363d' }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8b949e' }}>NAVIGATION</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8b949e', display: 'flex', padding: 4 }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Akademik group */}
        <div>
          <p style={{ padding: '0 8px 6px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8b949e', marginBottom: 2 }}>
            Akademik
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {akademikNav.map(({ to, icon, label, kbd, countKey, countColor, urgent, iconColor }) => (
              <li key={to}>
                <SideNavItem
                  to={to} icon={icon} label={label} kbd={kbd}
                  countVal={countKey && stats ? stats[countKey] : undefined}
                  countColor={countColor} urgent={urgent} iconColor={iconColor}
                  exact={to === '/'}
                />
              </li>
            ))}
          </ul>
        </div>

        {/* Jadwal & Tracker group */}
        <div>
          <p style={{ padding: '0 8px 6px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8b949e', marginBottom: 2 }}>
            Jadwal &amp; Tracker
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {trackerNav.map(({ to, icon, label, dot, sub, iconColor }) => (
              <li key={to}>
                <SideNavItem to={to} icon={icon} label={label} dot={dot} sub={sub} iconColor={iconColor} exact={to === '/reading'} />
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Bottom: Admin badge */}
      <div style={{ padding: '12px', borderTop: '1px solid #30363d' }}>
        {isAdmin ? (
          <div style={{
            padding: '10px 12px', borderRadius: 6,
            backgroundColor: '#161b22', border: '1px solid #30363d',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield size={14} style={{ color: '#58a6ff' }} />
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#e6edf3' }}>Admin Mode</span>
            </div>
            <button onClick={handleLogout} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#f85149', background: 'none', border: 'none', cursor: 'pointer' }}>
              exit
            </button>
          </div>
        ) : (
          <SideNavItem to="/admin" icon={Shield} label="Admin Login" />
        )}
      </div>
    </div>
  )
}

/* ─── Top command bar ────────────────────────────────────────── */
function TopBar({ onMenuOpen }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAdmin } = useAuth()

  const openCmdPalette = () => navigate('/search')

  // Keyboard shortcut ⌘K / Ctrl+K
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); navigate('/search') }
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') { e.preventDefault(); navigate('/search') }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate])

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 40,
      backgroundColor: 'rgba(22,27,34,0.95)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #30363d',
      padding: '0 16px', height: 49,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
    }}>
      {/* Left: mobile menu + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="lg:hidden" onClick={onMenuOpen} style={{
          padding: 6, borderRadius: 6, border: '1px solid #30363d',
          color: '#8b949e', background: 'none', cursor: 'pointer', display: 'flex',
        }}>
          <Menu size={16} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Logo */}
          <div style={{
            width: 28, height: 28, borderRadius: 6,
            backgroundColor: '#e6edf3', color: '#0d1117',
            fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 11,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>SK</div>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
            <span style={{ color: '#8b949e' }} className="hidden sm:inline">salaskuliah</span>
            <span style={{ color: '#30363d' }} className="hidden sm:inline">/</span>
            <span style={{ fontWeight: 600, color: '#e6edf3' }}>academic-hub</span>
            <span style={{
              marginLeft: 6, padding: '1px 8px', borderRadius: 99,
              border: '1px solid #30363d', fontSize: 10, color: '#8b949e',
            }}>main</span>
          </div>
        </div>
      </div>

      {/* Center: command palette */}
      <button onClick={openCmdPalette} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
        padding: '6px 12px', borderRadius: 6, width: 320,
        backgroundColor: '#0d1117', border: '1px solid #30363d',
        color: '#8b949e', fontSize: 12, cursor: 'pointer',
        transition: 'border-color 0.15s',
        fontFamily: 'JetBrains Mono, monospace',
      }}
        onMouseEnter={e => e.currentTarget.style.borderColor = '#8b949e'}
        onMouseLeave={e => e.currentTarget.style.borderColor = '#30363d'}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Terminal size={14} style={{ color: '#58a6ff', flexShrink: 0 }} />
          <span style={{ color: '#8b949e' }}>Type <kbd style={{ color: '#e6edf3', fontFamily: 'inherit' }}>/</kbd> or <kbd style={{ color: '#e6edf3', fontFamily: 'inherit' }}>⌘K</kbd> to jump...</span>
        </span>
        <span style={{
          fontSize: 10, padding: '1px 6px', borderRadius: 4,
          backgroundColor: '#161b22', border: '1px solid #30363d', color: '#8b949e',
        }}>⌘K</span>
      </button>

      {/* Right: New + admin badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Link to="/catatan" style={{ textDecoration: 'none' }}>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', borderRadius: 6,
            backgroundColor: '#238636', color: '#fff',
            border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
            transition: 'background-color 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2ea043'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#238636'}
          >
            <Plus size={14} />
            <span className="hidden sm:inline">New</span>
          </button>
        </Link>
        {isAdmin && (
          <div className="hidden md:flex" style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 10px', borderRadius: 6,
            backgroundColor: '#0d1117', border: '1px solid #30363d',
            fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#58a6ff',
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#3fb950' }} />
            admin_mode
          </div>
        )}
      </div>
    </header>
  )
}

/* ─── Root Layout ────────────────────────────────────────────── */
export default function Layout({ children, stats }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  useEffect(() => { setSidebarOpen(false) }, [location.pathname])

  return (
    <div style={{ backgroundColor: '#0d1117', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopBar onMenuOpen={() => setSidebarOpen(true)} />

      <div style={{ flex: 1, display: 'flex', maxWidth: 1440, width: '100%', margin: '0 auto' }}>

        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 40 }}
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar — fixed on mobile, sticky on desktop */}
        <aside style={{
          position: 'sticky', top: 49,
          height: 'calc(100vh - 49px)',
          flexShrink: 0, overflowY: 'auto',
        }} className="hidden lg:block">
          <SidebarInner stats={stats} />
        </aside>

        {/* Mobile sidebar */}
        {sidebarOpen && (
          <aside style={{
            position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50,
          }} className="lg:hidden">
            <SidebarInner stats={stats} onClose={() => setSidebarOpen(false)} />
          </aside>
        )}

        {/* Main content */}
        <main style={{ flex: 1, minWidth: 0, padding: '32px 32px 64px', overflowX: 'hidden' }}>
          {children}
        </main>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import AiFloatingButton from './AiFloatingButton'
import { NavLink, useLocation, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard, FolderGit2, GitPullRequest, FileCode2, BookMarked,
  Search, CalendarDays, Activity, Menu, X, Shield, Plus, Terminal,
  ChevronDown, ChevronRight, BarChart2, Bookmark, TrendingUp,
  Target, Calendar, Edit3, PieChart, Award, PanelLeftClose, PanelLeftOpen,
  Download, Bot,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

// JS-based breakpoint hook — tidak bergantung Tailwind
function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < breakpoint)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < breakpoint)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [breakpoint])
  return isMobile
}

/* --- Nav config ----------------------------------------------- */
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
  { to: '/tools',  icon: Download,     label: 'Media Downloader' },
  { to: '/ai',     icon: Bot,          label: 'AI Agent', iconColor: '#58A6FF' },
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

/* --- Single nav item ------------------------------------------- */
function SideNavItem({ to, icon: Icon, label, kbd, countVal, urgent, iconColor, dot, sub, exact = false }) {
  return (
    <NavLink to={to} end={exact} style={{ textDecoration: 'none' }}>
      {({ isActive }) => (
        <div
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: sub ? '5px 10px 5px 32px' : '7px 10px',
            borderRadius: 6, cursor: 'pointer', transition: 'all 0.15s',
            backgroundColor: isActive ? '#161b22' : 'transparent',
            border: isActive ? '1px solid #30363d' : '1px solid transparent',
            color: isActive ? '#e6edf3' : '#8b949e',
            fontSize: sub ? 11 : 12,
          }}
          onMouseEnter={e => { if (!isActive) { e.currentTarget.style.backgroundColor = 'rgba(22,27,34,0.6)'; e.currentTarget.style.color = '#e6edf3' } }}
          onMouseLeave={e => { if (!isActive) { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#8b949e' } }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            {Icon && <Icon size={sub ? 13 : 15} style={{ flexShrink: 0, color: isActive ? '#58a6ff' : (iconColor || 'currentColor') }} />}
            <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: isActive ? 600 : 400 }}>{label}</span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            {kbd && !countVal && <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#484f58' }}>{kbd}</span>}
            {countVal !== undefined && countVal > 0 && (
              <span style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 600,
                padding: '0px 5px', borderRadius: 99, minWidth: 18, textAlign: 'center',
                backgroundColor: urgent ? 'rgba(210,153,34,0.15)' : '#161b22',
                color: urgent ? '#d29922' : '#8b949e',
                border: urgent ? '1px solid rgba(210,153,34,0.3)' : '1px solid #30363d',
              }}>{countVal}</span>
            )}
            {dot && <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#3fb950', flexShrink: 0 }} />}
          </span>
        </div>
      )}
    </NavLink>
  )
}

/* --- Collapsible section --------------------------------------- */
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
        color: isActive && accentColor ? accentColor : '#8b949e',
      }}>
        {title}
        {open ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
      </button>
      {open && <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>{children}</div>}
    </div>
  )
}

/* --- Sidebar inner --------------------------------------------- */
function SidebarInner({ onClose, stats }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAdmin, logout } = useAuth()
  const isReading = location.pathname.startsWith('/reading')
  const isJadwal = location.pathname === '/jadwal'
  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div style={{
      width: 240, height: '100%', display: 'flex', flexDirection: 'column',
      backgroundColor: '#161b22', borderRight: '1px solid #30363d',
      fontFamily: 'Inter, sans-serif',
    }}>
      {/* Mobile close button */}
      {onClose && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #30363d' }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8b949e' }}>MENU</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8b949e', display: 'flex', padding: 4 }}>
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

        <div style={{ height: 1, background: '#30363d', margin: '0 4px' }} />

        <NavSection title="Jadwal & Tracker" defaultOpen={isJadwal} isActive={isJadwal}>
          {jadwalNav.map(({ to, icon, label }) => (
            <SideNavItem key={to} to={to} icon={icon} label={label} />
          ))}
        </NavSection>

        <div style={{ height: 1, background: '#30363d', margin: '0 4px' }} />

        <NavSection title="Reading Tracker" defaultOpen={isReading} isActive={isReading} accentColor="#3fb950">
          {readingNav.map(({ to, icon, label, dot, sub, iconColor, exact }) => (
            <SideNavItem key={to} to={to} icon={icon} label={label} dot={dot} sub={sub} iconColor={iconColor} exact={exact} />
          ))}
        </NavSection>
      </nav>

      {/* Admin + Footer */}
      {isAdmin && (
        <div style={{ padding: '0 10px 8px' }}>
          <div style={{ padding: '8px 10px', borderRadius: 6, backgroundColor: '#161b22', border: '1px solid #30363d', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Shield size={13} style={{ color: '#58a6ff' }} />
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#e6edf3' }}>Admin Mode</span>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <a href="/admin/ai-settings" onClick={e => { e.preventDefault(); window.location.href="/admin/ai-settings" }} style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#BC8CFF", background: "none", border: "none", cursor: "pointer", textDecoration: "none" }}>🤖 AI</a>
                <button onClick={handleLogout} style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#f85149", background: "none", border: "none", cursor: "pointer" }}>exit</button>
              </div>
          </div>
        </div>
      )}
      <div style={{ borderTop: '1px solid #30363d', padding: '8px 10px' }}>
        {!isAdmin && <SideNavItem to="/admin" icon={Shield} label="Admin Login" />}
      </div>
    </div>
  )
}

/* --- Top command bar ------------------------------------------- */
const PAGE_LABELS = {
  '/': 'dashboard', '/materi': 'materi-kuliah', '/tugas': 'daftar-tugas',
  '/catatan': 'catatan-akademik', '/literasi': 'literasi-jurnal',
  '/search': 'pencarian', '/jadwal': 'jadwal-harian', '/reading': 'reading-tracker',
  '/reading/books': 'my-books', '/reading/activity': 'reading-activity',
  '/reading/goals': 'reading-goals', '/reading/calendar': 'reading-calendar',
  '/reading/journal': 'reading-journal', '/reading/categories': 'reading-categories',
  '/reading/achievements': 'achievements', '/reading/reports': 'reading-reports',
  '/admin': 'admin',
}

function TopBar({ onMenuOpen, onSidebarToggle, sidebarCollapsed, isMobile }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAdmin } = useAuth()
  const pageLabel = PAGE_LABELS[location.pathname] || location.pathname.split('/').filter(Boolean).pop() || 'dashboard'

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
      backgroundColor: 'rgba(22,27,34,0.95)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #30363d',
      padding: '0 16px', height: 49,
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      {/* Satu tombol - hamburger di mobile, collapse di desktop */}
      {isMobile ? (
        <button onClick={onMenuOpen} style={{
          padding: 6, borderRadius: 6, border: '1px solid #30363d',
          color: '#8b949e', background: 'none', cursor: 'pointer', display: 'flex',
        }}>
          <Menu size={16} />
        </button>
      ) : (
        <button onClick={onSidebarToggle} style={{
          padding: 6, borderRadius: 6, border: '1px solid #30363d',
          color: '#8b949e', background: 'none', cursor: 'pointer', display: 'flex',
          transition: 'color 0.15s, border-color 0.15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.color = '#e6edf3'; e.currentTarget.style.borderColor = '#58a6ff' }}
          onMouseLeave={e => { e.currentTarget.style.color = '#8b949e'; e.currentTarget.style.borderColor = '#30363d' }}
          title={sidebarCollapsed ? 'Buka sidebar' : 'Tutup sidebar'}
        >
          {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      )}

      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'JetBrains Mono, monospace', fontSize: 12, minWidth: 0, overflow: 'hidden' }}>
        <div style={{
          width: 24, height: 24, borderRadius: 4, flexShrink: 0,
          backgroundColor: '#E6EDF3', color: '#0D1117',
          fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>SK</div>
        {!isMobile && <span style={{ color: '#8b949e', flexShrink: 0 }}>salaskuliah</span>}
        {!isMobile && <span style={{ color: '#484f58', flexShrink: 0 }}>/</span>}
        <span style={{ fontWeight: 600, color: '#e6edf3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pageLabel}</span>
        <span style={{ padding: '1px 7px', borderRadius: 99, border: '1px solid #30363d', fontSize: 10, color: '#8b949e', flexShrink: 0 }}>main</span>
      </div>

      <div style={{ flex: 1 }} />

      {/* Search - hanya desktop */}
      {!isMobile && (
        <button onClick={() => navigate('/search')} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
          padding: '5px 12px', borderRadius: 6, width: 230,
          backgroundColor: '#0d1117', border: '1px solid #30363d',
          color: '#8b949e', fontSize: 12, cursor: 'pointer',
          fontFamily: 'JetBrains Mono, monospace', transition: 'border-color 0.15s',
          flexShrink: 0,
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#8b949e'}
          onMouseLeave={e => e.currentTarget.style.borderColor = '#30363d'}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Terminal size={13} style={{ color: '#58a6ff' }} />
            <span>Type / or &#8984;K to jump...</span>
          </span>
          <span style={{ fontSize: 10, padding: '1px 5px', borderRadius: 4, backgroundColor: '#161b22', border: '1px solid #30363d', color: '#8b949e' }}>&#8984;K</span>
        </button>
      )}

      {/* New - hanya desktop */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {!isMobile && (
          <Link to="/catatan" style={{ textDecoration: 'none' }}>
            <button style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '5px 12px', borderRadius: 6,
              backgroundColor: '#238636', color: '#fff',
              border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
              transition: 'background-color 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2ea043'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#238636'}
            >
              <Plus size={14} /> New
            </button>
          </Link>
        )}
        {isAdmin && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 6,
            backgroundColor: '#161b22', border: '1px solid #30363d',
            fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#58a6ff',
            flexShrink: 0,
          }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#3fb950' }} />
            {!isMobile && 'admin_mode'}
          </div>
        )}
      </div>
    </header>
  )
}

/* --- Root Layout ----------------------------------------------- */
export default function Layout({ children, stats }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sk-sidebar-collapsed') === '1')
  const location = useLocation()
  const isMobile = useIsMobile(768)  // < 768px = mobile

  useEffect(() => { setMobileOpen(false) }, [location.pathname])
  useEffect(() => { localStorage.setItem('sk-sidebar-collapsed', collapsed ? '1' : '0') }, [collapsed])
  // Auto-close mobile sidebar saat resize ke desktop
  useEffect(() => { if (!isMobile) setMobileOpen(false) }, [isMobile])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopBar
        onMenuOpen={() => setMobileOpen(true)}
        onSidebarToggle={() => setCollapsed(c => !c)}
        sidebarCollapsed={collapsed}
        isMobile={isMobile}
      />

      <div style={{ flex: 1, display: 'flex' }}>

        {/* Mobile overlay + drawer */}
        {isMobile && mobileOpen && (
          <>
            <div
              style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 40 }}
              onClick={() => setMobileOpen(false)}
            />
            <aside style={{ position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50 }}>
              <SidebarInner stats={stats} onClose={() => setMobileOpen(false)} />
            </aside>
          </>
        )}

        {/* Desktop sidebar */}
        {!isMobile && (
          <aside style={{ position: 'sticky', top: 49, height: 'calc(100vh - 49px)', flexShrink: 0, overflowY: 'auto' }}>
            {!collapsed && <SidebarInner stats={stats} />}
            {collapsed && (
              <div style={{ width: 48, height: '100%', backgroundColor: '#161b22', borderRight: '1px solid #30363d', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 12 }}>
                {/* collapsed: kosong, tombol collapse ada di topbar */}
              </div>
            )}
          </aside>
        )}

        {/* Main content */}
        <main style={{
          flex: 1, minWidth: 0, overflowX: 'hidden',
          padding: isMobile ? '16px 16px 64px' : '28px 32px 64px',
        }}>
          {children}
        </main>
      </div>
      {/* Floating AI button — muncul kalau ada sesi di-minimize */}
      <AiFloatingButton />
    </div>
  )
}



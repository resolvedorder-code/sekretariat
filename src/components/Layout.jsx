import { useState, Component } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { suratFileUrl } from '../apiClient'

const IconDashboard = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="9" rx="1" />
    <rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" />
    <rect x="3" y="16" width="7" height="5" rx="1" />
  </svg>
)

const IconInbox = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
)

const IconSend = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
)

const IconShield = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
)

const IconChart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
)

const IconSettings = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

const IconUser = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)

const IconMail = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
)

const IconMenu = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
)

function getInitials(name) {
  const text = typeof name === 'string' ? name.trim() : ''
  if (!text) return '?'
  return text
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

class PageGuard extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <div className="alert alert-error">
          Halaman ini gagal dibuka: {this.state.error.message}
        </div>
      )
    }
    return this.props.children
  }
}

export default function Layout({ children }) {
  const { user } = useAuth() || {}
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  const photoUrl = user?.foto_profil ? suratFileUrl(user.foto_profil) : null

  return (
    <div className="app-shell">
      <button
        type="button"
        className="menu-toggle"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label="Toggle menu"
      >
        <IconMenu />
      </button>

      <div
        className={`sidebar-overlay${menuOpen ? ' open' : ''}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      <aside className={`sidebar${menuOpen ? ' open' : ''}`}>
        <div className="sidebar-inner">
          <div className="brand">
            <div className="brand-icon">
              <IconMail />
            </div>
            <div className="brand-text">
              <span className="brand-title">Pengelolaan Surat</span>
              <span className="brand-sub">Administrasi &amp; Arsip</span>
            </div>
          </div>

          <nav>
            <div className="nav-section-label">Menu Utama</div>
            <NavLink to="/" end onClick={closeMenu}>
              <IconDashboard /> Dashboard
            </NavLink>
            <NavLink to="/surat-masuk" onClick={closeMenu}>
              <IconInbox /> Surat Masuk
            </NavLink>
            <NavLink to="/surat-keluar" onClick={closeMenu}>
              <IconSend /> Surat Keluar
            </NavLink>
            <NavLink to="/surat-hsse" onClick={closeMenu}>
              <IconShield /> Surat HSSE
            </NavLink>
            <NavLink to="/rekap" onClick={closeMenu}>
              <IconChart /> Rekap
            </NavLink>

            <div className="nav-section-label">Sistem</div>
            <NavLink to="/pengaturan" onClick={closeMenu}>
              <IconSettings /> Pengaturan
            </NavLink>
            <NavLink to="/profil" onClick={closeMenu}>
              <IconUser /> Profil
            </NavLink>
          </nav>

          <Link to="/profil" className="user-box" onClick={closeMenu} style={{ textDecoration: 'none' }}>
            <div className="user-avatar">
              {photoUrl ? (
                <img src={photoUrl} alt="" className="user-avatar-img" />
              ) : (
                getInitials(user?.nama_pegawai)
              )}
            </div>
            <div className="user-info">
              <div className="user-name">{typeof user?.nama_pegawai === 'string' ? user.nama_pegawai : ''}</div>
              <div className="user-role">{typeof user?.nama_jabatan === 'string' ? user.nama_jabatan : ''}</div>
            </div>
          </Link>
        </div>
      </aside>

      <main className="content">
        <PageGuard key={location.pathname}>{children}</PageGuard>
      </main>
    </div>
  )
}

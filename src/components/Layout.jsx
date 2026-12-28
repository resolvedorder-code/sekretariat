import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-inner">
          <div className="brand">
            <div className="brand-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <div>
              <div className="brand-title">Pengelolaan Surat</div>
              <div className="brand-sub">Administrasi & Arsip</div>
            </div>
          </div>

          <nav>
            <div className="nav-section-label">Menu Utama</div>
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/surat-masuk">Surat Masuk</NavLink>
            <NavLink to="/surat-keluar">Surat Keluar</NavLink>
            <NavLink to="/surat-hsse">Surat HSSE</NavLink>
            <NavLink to="/rekap">Rekap</NavLink>

            <div className="nav-section-label">Sistem</div>
            <NavLink to="/pengaturan">Pengaturan</NavLink>
            <NavLink to="/profil">Profil</NavLink>
          </nav>

          <div className="user-box">
            <div className="user-avatar">{user?.nama_pegawai?.[0] || 'U'}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="user-name">{user?.nama_pegawai || 'User'}</div>
              <div className="user-role">Admin</div>
            </div>
            <button type="button" className="btn btn-sm" onClick={handleLogout} style={{ padding: '0.25rem 0.5rem' }}>
              Keluar
            </button>
          </div>
        </div>
      </aside>

      <main className="content">{children}</main>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../apiClient'
import { useAuth } from '../context/AuthContext'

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

const IconOut = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 2L11 13" />
    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
)

const IconIn = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
)

export default function Dashboard() {
  const { user, isSekretaris } = useAuth()
  const [counts, setCounts] = useState(null)

  useEffect(() => {
    let ignore = false

    async function load() {
      if (isSekretaris) {
        const [{ count: masuk }, { count: keluar }] = await Promise.all([
          supabase.from('surat_masuk').select('*', { count: 'exact', head: true }),
          supabase.from('surat_keluar').select('*', { count: 'exact', head: true }),
        ])
        if (!ignore) setCounts({ surat_masuk: masuk ?? 0, surat_keluar: keluar ?? 0 })
      } else {
        const [{ count: kirim }, { count: terima }] = await Promise.all([
          supabase
            .from('disposisi')
            .select('*', { count: 'exact', head: true })
            .eq('id_pegawai_pengirim', user.id_pegawai),
          supabase
            .from('disposisi')
            .select('*', { count: 'exact', head: true })
            .eq('id_pegawai_penerima', user.id_pegawai),
        ])
        if (!ignore) setCounts({ disposisi_keluar: kirim ?? 0, disposisi_masuk: terima ?? 0 })
      }
    }

    load()
    return () => { ignore = true }
  }, [isSekretaris, user])

  const firstName = user?.nama_pegawai?.split(/\s+/)[0] ?? ''

  return (
    <div>
      <div className="welcome-banner">
        <h1>Selamat datang, {firstName}!</h1>
        <p>
          {isSekretaris
            ? 'Kelola surat masuk, surat keluar, dan rekap dari satu tempat.'
            : 'Pantau disposisi yang Anda kirim dan terima.'}
        </p>
      </div>

      <div className="stat-grid">
        {isSekretaris ? (
          <>
            <Link to="/surat-masuk" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="stat-card">
                <div className="stat-icon"><IconInbox /></div>
                <div className="stat-value">{counts?.surat_masuk ?? '…'}</div>
                <div className="stat-label">Total Surat Masuk</div>
              </div>
            </Link>
            <Link to="/surat-keluar" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="stat-card stat-teal">
                <div className="stat-icon"><IconSend /></div>
                <div className="stat-value">{counts?.surat_keluar ?? '…'}</div>
                <div className="stat-label">Total Surat Keluar</div>
              </div>
            </Link>
          </>
        ) : (
          <>
            <div className="stat-card">
              <div className="stat-icon"><IconOut /></div>
              <div className="stat-value">{counts?.disposisi_keluar ?? '…'}</div>
              <div className="stat-label">Disposisi Terkirim</div>
            </div>
            <div className="stat-card stat-teal">
              <div className="stat-icon"><IconIn /></div>
              <div className="stat-value">{counts?.disposisi_masuk ?? '…'}</div>
              <div className="stat-label">Disposisi Diterima</div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

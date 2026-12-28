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

const IconShield = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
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

async function loadSurat(table) {
  const { data, error } = await supabase
    .from(table)
    .select('id_surat, nomor_surat, perihal, tgl_kirim')
    .order('id_surat', { ascending: false })
  if (error || !Array.isArray(data)) return []
  return data
}

function RecentCard({ title, href, rows, accent }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 14,
      padding: '1rem 1.1rem',
      boxShadow: 'var(--shadow)',
      borderTop: `3px solid ${accent}`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <strong style={{ color: 'var(--text)' }}>{title}</strong>
        <Link to={href} style={{ fontSize: '0.82rem' }}>Lihat semua</Link>
      </div>
      {rows.length === 0 && <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Belum ada surat.</div>}
      <ol style={{ margin: 0, paddingLeft: '1.15rem', display: 'grid', gap: 8 }}>
        {rows.map((row) => (
          <li key={row.id_surat}>
            <div style={{ fontWeight: 650, color: 'var(--text)' }}>{row.nomor_surat || '—'}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {row.tgl_kirim || '—'}{row.perihal ? ` · ${row.perihal}` : ''}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function Dashboard() {
  const { user, isSekretaris } = useAuth()
  const [counts, setCounts] = useState(null)
  const [recent, setRecent] = useState({ masuk: [], keluar: [], hsse: [] })

  useEffect(() => {
    let ignore = false

    async function load() {
      if (isSekretaris) {
        const [masuk, keluar, hsse] = await Promise.all([
          loadSurat('surat_masuk'),
          loadSurat('surat_keluar'),
          loadSurat('surat_hsse'),
        ])
        if (!ignore) {
          setCounts({ surat_masuk: masuk.length, surat_keluar: keluar.length, surat_hsse: hsse.length })
          setRecent({ masuk: masuk.slice(0, 3), keluar: keluar.slice(0, 3), hsse: hsse.slice(0, 3) })
        }
      } else {
        const [{ data: kirim }, { data: terima }] = await Promise.all([
          supabase.from('disposisi').select('id_disposisi').eq('id_pegawai_pengirim', user.id_pegawai),
          supabase.from('disposisi').select('id_disposisi').eq('id_pegawai_penerima', user.id_pegawai),
        ])
        if (!ignore) {
          setCounts({
            disposisi_keluar: Array.isArray(kirim) ? kirim.length : 0,
            disposisi_masuk: Array.isArray(terima) ? terima.length : 0,
          })
        }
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
            ? 'Kelola surat masuk, surat keluar, dan surat HSSE dari satu tempat.'
            : 'Pantau disposisi yang Anda kirim dan terima.'}
        </p>
      </div>

      <div className="stat-grid">
        {isSekretaris ? (
          <>
            <Link to="/surat-masuk" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="stat-card">
                <div className="stat-icon"><IconInbox /></div>
                <div className="stat-value">{counts ? counts.surat_masuk : '…'}</div>
                <div className="stat-label">Total Surat Masuk</div>
              </div>
            </Link>
            <Link to="/surat-keluar" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="stat-card stat-teal">
                <div className="stat-icon"><IconSend /></div>
                <div className="stat-value">{counts ? counts.surat_keluar : '…'}</div>
                <div className="stat-label">Total Surat Keluar</div>
              </div>
            </Link>
            <Link to="/surat-hsse" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="stat-card stat-amber">
                <div className="stat-icon"><IconShield /></div>
                <div className="stat-value">{counts ? counts.surat_hsse : '…'}</div>
                <div className="stat-label">Total Surat HSSE</div>
              </div>
            </Link>
          </>
        ) : (
          <>
            <div className="stat-card">
              <div className="stat-icon"><IconOut /></div>
              <div className="stat-value">{counts ? counts.disposisi_keluar : '…'}</div>
              <div className="stat-label">Disposisi Terkirim</div>
            </div>
            <div className="stat-card stat-teal">
              <div className="stat-icon"><IconIn /></div>
              <div className="stat-value">{counts ? counts.disposisi_masuk : '…'}</div>
              <div className="stat-label">Disposisi Diterima</div>
            </div>
          </>
        )}
      </div>

      {isSekretaris && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginTop: 16 }}>
          <RecentCard title="3 Surat Masuk Terakhir" href="/surat-masuk" rows={recent.masuk} accent="#22d3ee" />
          <RecentCard title="3 Surat Keluar Terakhir" href="/surat-keluar" rows={recent.keluar} accent="#34d399" />
          <RecentCard title="3 Surat HSSE Terakhir" href="/surat-hsse" rows={recent.hsse} accent="#fbbf24" />
        </div>
      )}
    </div>
  )
}

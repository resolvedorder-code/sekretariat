import { Component, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../apiClient'
import { useAuth } from '../context/AuthContext'

class Guard extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return <div className="alert alert-error">Dashboard gagal ditampilkan: {this.state.error.message}</div>
    }
    return this.props.children
  }
}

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

function text(value) {
  if (value == null || value === '') return ''
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  return ''
}

async function loadSurat(table) {
  try {
    const res = await supabase.from(table).select('*')
    const rows = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
    return rows
      .filter((row) => row && typeof row === 'object')
      .sort((a, b) => Number(b.id_surat || 0) - Number(a.id_surat || 0))
  } catch {
    return []
  }
}

function RecentCard({ title, href, rows, accent }) {
  const list = Array.isArray(rows) ? rows : []
  return (
    <div className="stat-card" style={{ borderTop: `3px solid ${accent}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
        <strong>{title}</strong>
        <Link to={href}>Lihat semua</Link>
      </div>
      {list.length === 0 && <div className="hint-text">Belum ada surat.</div>}
      <ol style={{ margin: 0, paddingLeft: '1.15rem' }}>
        {list.map((row) => (
          <li key={text(row.id_surat) || text(row.nomor_surat)} style={{ marginBottom: 8 }}>
            <div style={{ fontWeight: 700 }}>{text(row.nomor_surat) || '—'}</div>
            <div className="hint-text">{text(row.tgl_kirim) || text(row.tgl_terima) || '—'}{text(row.perihal) ? ` · ${text(row.perihal)}` : ''}</div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function DashboardView() {
  const auth = useAuth() || {}
  const user = auth.user
  const isSekretaris = auth.isSekretaris !== false
  const [counts, setCounts] = useState(null)
  const [recent, setRecent] = useState({ masuk: [], keluar: [], hsse: [] })
  const [note, setNote] = useState('')

  useEffect(() => {
    let ignore = false
    async function load() {
      const [masuk, keluar, hsse] = await Promise.all([
        loadSurat('surat_masuk'),
        loadSurat('surat_keluar'),
        loadSurat('surat_hsse'),
      ])
      if (ignore) return
      setCounts({
        surat_masuk: masuk.length,
        surat_keluar: keluar.length,
        surat_hsse: hsse.length,
      })
      setRecent({
        masuk: masuk.slice(0, 3),
        keluar: keluar.slice(0, 3),
        hsse: hsse.slice(0, 3),
      })
      if (!masuk.length && !keluar.length && !hsse.length) {
        setNote('Data surat tidak terbaca. Periksa koneksi database.')
      }
    }
    load()
    return () => { ignore = true }
  }, [])

  const firstName = text(user?.nama_pegawai).split(/\s+/)[0] || ''

  return (
    <div>
      <div className="welcome-banner">
        <h1>Selamat datang{firstName ? `, ${firstName}` : ''}!</h1>
        <p>{isSekretaris ? 'Kelola surat masuk, surat keluar, dan surat HSSE dari satu tempat.' : 'Ringkasan surat.'}</p>
      </div>

      {note && <div className="alert alert-error">{note}</div>}

      <div className="stat-grid">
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
      </div>

      <div className="stat-grid" style={{ marginTop: 16 }}>
        <RecentCard title="3 Surat Masuk Terakhir" href="/surat-masuk" rows={recent.masuk} accent="#22d3ee" />
        <RecentCard title="3 Surat Keluar Terakhir" href="/surat-keluar" rows={recent.keluar} accent="#34d399" />
        <RecentCard title="3 Surat HSSE Terakhir" href="/surat-hsse" rows={recent.hsse} accent="#fbbf24" />
      </div>
    </div>
  )
}

export default function Dashboard() {
  return (
    <Guard>
      <DashboardView />
    </Guard>
  )
}

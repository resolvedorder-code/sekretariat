import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../apiClient'

export default function Dashboard() {
  const [stats, setStats] = useState({ masuk: 0, keluar: 0, hsse: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [masuk, keluar, hsse] = await Promise.all([
          supabase.from('surat_masuk').select('id_surat', { count: 'exact', head: true }),
          supabase.from('surat_keluar').select('id_surat', { count: 'exact', head: true }),
          supabase.from('surat_hsse').select('id_surat', { count: 'exact', head: true }).catch(() => ({ count: 0 })),
        ])
        setStats({
          masuk: masuk.count ?? 0,
          keluar: keluar.count ?? 0,
          hsse: hsse.count ?? 0,
        })
      } catch (e) {
        console.error(e)
      }
      setLoading(false)
    }
    load()
  }, [])

  const cards = [
    { title: 'Surat Masuk', value: stats.masuk, to: '/surat-masuk', color: '#0ea5e9', icon: 'inbox' },
    { title: 'Surat Keluar', value: stats.keluar, to: '/surat-keluar', color: '#6366f1', icon: 'send' },
    { title: 'Surat HSSE', value: stats.hsse, to: '/surat-hsse', color: '#10b981', icon: 'shield' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 style={{ marginBottom: 4 }}>Selamat datang</h1>
          <p style={{ margin: 0, color: 'var(--muted)' }}>Kelola surat masuk, surat keluar, dan surat HSSE dari satu tempat.</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Memuat statistik…</div>
      ) : (
        <div className="stat-grid">
          {cards.map((c) => (
            <Link key={c.title} to={c.to} className="stat-card" style={{ textDecoration: 'none' }}>
              <div className="stat-icon" style={{ background: c.color + '15', color: c.color }}>
                {c.icon === 'inbox' && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-6l-2 3h-4l-2-3H2" />
                    <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                  </svg>
                )}
                {c.icon === 'send' && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                )}
                {c.icon === 'shield' && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                )}
              </div>
              <div>
                <div className="stat-value">{c.value}</div>
                <div className="stat-label">{c.title}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

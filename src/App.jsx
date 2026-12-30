import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { isSupabaseConfigured } from './apiClient'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import SuratMasuk from './pages/SuratMasuk'
import SuratKeluar from './pages/SuratKeluar'
import SuratHSSE from './pages/SuratHSSE'
import Disposisi from './pages/Disposisi'
import DisposisiMasuk from './pages/DisposisiMasuk'
import DisposisiKeluar from './pages/DisposisiKeluar'
import DisposisiKeluarDetail from './pages/DisposisiKeluarDetail'
import Pengaturan from './pages/Pengaturan'
import Rekap from './pages/Rekap'
import Profil from './pages/Profil'

function ConfigError() {
  const urlSet = Boolean((import.meta.env.VITE_SUPABASE_URL || '').trim())
  const keySet = Boolean((import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim())

  return (
    <div className="boot-error">
      <div style={{ maxWidth: 560, textAlign: 'left' }}>
        <p style={{ fontSize: '1.2rem', marginBottom: '0.75rem', color: 'var(--text)' }}>
          <strong>Supabase belum dikonfigurasi</strong>
        </p>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Environment variable berikut wajib diisi di platform deploy, lalu <strong>redeploy</strong>:
        </p>

        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: '1rem 1.15rem',
          marginBottom: '1.25rem',
          fontSize: '0.9rem',
        }}>
          <div style={{ marginBottom: '0.5rem' }}>
            <code>VITE_SUPABASE_URL</code>
            <span style={{
              marginLeft: 8,
              fontSize: '0.75rem',
              fontWeight: 600,
              color: urlSet ? 'var(--success)' : 'var(--danger)',
            }}>
              {urlSet ? '✓ terdeteksi' : '✗ kosong / tidak valid'}
            </span>
          </div>
          <div>
            <code>VITE_SUPABASE_ANON_KEY</code>
            <span style={{
              marginLeft: 8,
              fontSize: '0.75rem',
              fontWeight: 600,
              color: keySet ? 'var(--success)' : 'var(--danger)',
            }}>
              {keySet ? '✓ terdeteksi' : '✗ kosong'}
            </span>
          </div>
        </div>

        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
          <strong>Cara mengisi (Netlify)</strong>
        </p>
        <ol style={{ color: 'var(--text-secondary)', lineHeight: 1.7, paddingLeft: '1.25rem', marginBottom: '1rem' }}>
          <li>Site configuration → Environment variables</li>
          <li>Add variable: <code>VITE_SUPABASE_URL</code> = <code>https://xxxx.supabase.co</code></li>
          <li>Add variable: <code>VITE_SUPABASE_ANON_KEY</code> = anon key dari Supabase</li>
          <li>Deploys → Trigger deploy → <strong>Clear cache and deploy site</strong></li>
        </ol>

        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
          <strong>Cara mengisi (Vercel)</strong>
        </p>
        <ol style={{ color: 'var(--text-secondary)', lineHeight: 1.7, paddingLeft: '1.25rem', marginBottom: '1rem' }}>
          <li>Project → Settings → Environment Variables</li>
          <li>Tambah kedua variabel (Production + Preview)</li>
          <li>Deployments → … → Redeploy (centang “Use existing Build Cache” OFF jika perlu)</li>
        </ol>

        <p style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
          Sumber key: Supabase Dashboard → Project Settings → API → Project URL &amp; anon public.
          Setelah schema.sql dijalankan, refresh halaman ini.
        </p>
      </div>
    </div>
  )
}

function AppShell() {
  const auth = useAuth() || {}
  const user = auth.user
  const error = auth.error

  if (error) {
    return (
      <div className="boot-error">
        <div style={{ maxWidth: 520, textAlign: 'left' }}>
          <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--text)' }}>
            <strong>Gagal memuat aplikasi</strong>
          </p>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{error}</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <div className="boot-loading">Memuat…</div>
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/surat-masuk" element={<SuratMasuk />} />
        <Route path="/surat-keluar" element={<SuratKeluar />} />
        <Route path="/surat-hsse" element={<SuratHSSE />} />
        <Route path="/pengaturan" element={<Pengaturan />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/rekap" element={<Rekap />} />
        <Route path="/disposisi/:id" element={<Disposisi />} />
        <Route path="/disposisi-masuk" element={<DisposisiMasuk />} />
        <Route path="/disposisi-keluar" element={<DisposisiKeluar />} />
        <Route path="/disposisi-keluar/:id" element={<DisposisiKeluarDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  if (!isSupabaseConfigured) {
    return <ConfigError />
  }

  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}

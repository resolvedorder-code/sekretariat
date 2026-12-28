import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import SuratMasuk from './pages/SuratMasuk'
import SuratKeluar from './pages/SuratKeluar'
import SuratHSSE from './pages/SuratHSSE'
import Rekap from './pages/Rekap'
import Pengaturan from './pages/Pengaturan'
import Profil from './pages/Profil'
import Disposisi from './pages/Disposisi'
import DisposisiMasuk from './pages/DisposisiMasuk'
import DisposisiKeluar from './pages/DisposisiKeluar'
import DisposisiKeluarDetail from './pages/DisposisiKeluarDetail'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/surat-masuk" element={<SuratMasuk />} />
        <Route path="/surat-keluar" element={<SuratKeluar />} />
        <Route path="/surat-hsse" element={<SuratHSSE />} />
        <Route path="/rekap" element={<Rekap />} />
        <Route path="/pengaturan" element={<Pengaturan />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/disposisi" element={<Disposisi />} />
        <Route path="/disposisi-masuk" element={<DisposisiMasuk />} />
        <Route path="/disposisi-keluar" element={<DisposisiKeluar />} />
        <Route path="/disposisi-keluar/:id" element={<DisposisiKeluarDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

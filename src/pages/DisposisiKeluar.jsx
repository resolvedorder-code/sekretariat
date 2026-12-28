import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../apiClient'
import { useAuth } from '../context/AuthContext'

export default function DisposisiKeluar() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    async function load() {
      const { data } = await supabase
        .from('disposisi')
        .select(
          'id_disposisi, id_surat, tgl_disposisi, keterangan, penerima:id_pegawai_penerima(nama_pegawai, jabatan:id_jabatan(nama_jabatan)), surat_masuk:id_surat(nomor_surat, perihal, status)'
        )
        .eq('id_pegawai_pengirim', user.id_pegawai)
        .order('tgl_disposisi', { ascending: false })
      if (!ignore) {
        setItems(data ?? [])
        setLoading(false)
      }
    }
    load()
    return () => { ignore = true }
  }, [user])

  return (
    <div>
      <h1>Disposisi Keluar</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Tanggal</th><th>No. Surat</th><th>Perihal</th><th>Kepada</th><th>Jabatan</th><th>Keterangan</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={8}>Memuat…</td></tr>}
            {!loading && items.length === 0 && <tr><td colSpan={8}>Belum ada disposisi terkirim.</td></tr>}
            {items.map((d) => (
              <tr key={d.id_disposisi}>
                <td>{new Date(d.tgl_disposisi).toLocaleString('id-ID')}</td>
                <td>{d.surat_masuk?.nomor_surat}</td>
                <td>{d.surat_masuk?.perihal}</td>
                <td>{d.penerima?.nama_pegawai}</td>
                <td>{d.penerima?.jabatan?.nama_jabatan}</td>
                <td>{d.keterangan}</td>
                <td>{d.surat_masuk?.status}</td>
                <td><Link className="btn btn-sm" to={`/disposisi-keluar/${d.id_surat}`}>Detail</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

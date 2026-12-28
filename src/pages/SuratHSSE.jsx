import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../apiClient'

export default function SuratHSSE() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [rows, setRows] = useState([])

  useEffect(() => {
    async function load() {
      try {
        const { data, error } = await supabase
          .from('surat_hsse')
          .select('*')
          .order('id_surat', { ascending: false })
        if (error) throw error
        setRows(data ?? [])
      } catch (err) {
        setError(err.message || 'Gagal memuat data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <div className="loading-state">Memuat Surat HSSE…</div>

  if (error) {
    return (
      <div>
        <div className="page-header">
          <h1>Surat HSSE</h1>
        </div>
        <div className="alert alert-error">
          Gagal memuat data: {error}
          <br />
          <small>Pastikan tabel surat_hsse sudah dibuat dan diizinkan di server.</small>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <h1>Surat HSSE</h1>
        <Link className="btn btn-primary" to="/pengaturan">Pengaturan</Link>
      </div>

      {rows.length === 0 ? (
        <div className="empty-state">
          Belum ada surat HSSE.
          <br />
          <small>Buat kategori dulu di halaman Pengaturan.</small>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>No. Surat</th>
                <th>Tanggal</th>
                <th>Tujuan</th>
                <th>Perihal</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id_surat}>
                  <td>{r.nomor_surat}</td>
                  <td>{r.tgl_kirim}</td>
                  <td>{r.tujuan}</td>
                  <td>{r.perihal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

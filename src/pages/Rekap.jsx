import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../apiClient'
import NomorSuratLink from '../components/NomorSuratLink'
import { categoryColor } from '../categoryColors'

const TANPA_KATEGORI = 'Tanpa Kategori'

function sanitizeSheetName(name) {
  return name.replace(/[:\\/?*[\]]/g, '-').slice(0, 31) || 'Sheet'
}

export default function Rekap() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [tahun, setTahun] = useState('semua')

  useEffect(() => {
    async function load() {
      setLoading(true)
      const [{ data: suratData }, { data: kategoriData }] = await Promise.all([
        supabase.from('surat_keluar').select('*').order('tgl_kirim', { ascending: false }),
        supabase.from('kategori_surat_keluar').select('id_kategori, nama_kategori, kode'),
      ])
      const kategoriMap = Object.fromEntries((kategoriData ?? []).map(k => [k.id_kategori, k]))
      const enriched = (suratData ?? []).map(row => ({
        ...row,
        kategori: kategoriMap[row.id_kategori] || null,
      }))
      setRows(enriched)
      setLoading(false)
    }
    load()
  }, [])

  const tahunList = useMemo(() => {
    const years = new Set(rows.map((r) => new Date(r.tgl_kirim).getFullYear()))
    return Array.from(years).sort((a, b) => b - a)
  }, [rows])

  const filteredRows = useMemo(() => {
    if (tahun === 'semua') return rows
    return rows.filter((r) => String(new Date(r.tgl_kirim).getFullYear()) === String(tahun))
  }, [rows, tahun])

  const grouped = useMemo(() => {
    const map = new Map()
    for (const row of filteredRows) {
      const key = row.kategori?.nama_kategori ?? TANPA_KATEGORI
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(row)
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b))
  }, [filteredRows])

  async function handleExportExcel() {
    const XLSX = await import('xlsx')
    const wb = XLSX.utils.book_new()

    const ringkasan = grouped.map(([nama, items]) => ({ Kategori: nama, 'Jumlah Surat': items.length }))
    ringkasan.push({ Kategori: 'Total', 'Jumlah Surat': filteredRows.length })
    const wsRingkasan = XLSX.utils.json_to_sheet(ringkasan)
    XLSX.utils.book_append_sheet(wb, wsRingkasan, 'Ringkasan')

    for (const [nama, items] of grouped) {
      const data = items.map((row, i) => ({
        No: i + 1,
        'Nomor Surat': row.nomor_surat,
        'Tanggal Kirim': row.tgl_kirim,
        Tujuan: row.tujuan,
        Perihal: row.perihal,
      }))
      const ws = XLSX.utils.json_to_sheet(data)
      XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(nama))
    }

    const label = tahun === 'semua' ? 'semua-tahun' : tahun
    XLSX.writeFile(wb, `rekap-surat-keluar-${label}.xlsx`)
  }

  return (
    <div>
      <div className="page-header">
        <h1>Rekap Surat Keluar</h1>
        <div className="row-actions">
          <select value={tahun} onChange={(e) => setTahun(e.target.value)} className="year-select">
            <option value="semua">Semua Tahun</option>
            {tahunList.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <button className="btn btn-primary" onClick={handleExportExcel} disabled={loading || filteredRows.length === 0}>
            Unduh Excel
          </button>
        </div>
      </div>

      {loading && <div className="loading-state">Memuat data rekap…</div>}
      {!loading && filteredRows.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>
          Belum ada data surat keluar untuk ditampilkan.
        </div>
      )}

      {!loading && grouped.length > 0 && (
        <>
          <div className="table-wrap" style={{ marginBottom: '1.75rem' }}>
            <table>
              <thead><tr><th>Kategori</th><th>Jumlah Surat</th></tr></thead>
              <tbody>
                {grouped.map(([nama, items]) => (
                  <tr key={nama}><td>{nama}</td><td>{items.length}</td></tr>
                ))}
                <tr><td><strong>Total</strong></td><td><strong>{filteredRows.length}</strong></td></tr>
              </tbody>
            </table>
          </div>

          {grouped.map(([nama, items]) => {
            const c = categoryColor(nama)
            return (
            <div className="rekap-group" key={nama} style={{ borderColor: c.border, marginBottom: '1.5rem' }}>
              <div className="rekap-group-header" style={{ background: c.soft, borderBottomColor: c.border, padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ color: c.text, margin: 0 }}>{nama}</h2>
                <span className="rekap-count" style={{ background: c.bg, color: c.text, padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600 }}>{items.length} surat</span>
              </div>
              <div className="table-wrap" style={{ border: 'none', borderRadius: 0, boxShadow: 'none' }}>
                <table>
                  <thead><tr><th>Nomor Surat</th><th>Tgl Kirim</th><th>Tujuan</th><th>Perihal</th></tr></thead>
                  <tbody>
                    {items.map((row, idx) => (
                      <tr key={row.id_surat} style={{ background: idx % 2 === 0 ? c.soft : 'transparent' }}>
                        <td><NomorSuratLink nomor={row.nomor_surat} fileName={row.file_surat} /></td>
                        <td>{row.tgl_kirim}</td>
                        <td>{row.tujuan}</td>
                        <td className="td-perihal">{row.perihal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )})}
        </>
      )}
    </div>
  )
}

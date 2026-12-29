import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../apiClient'

function formatTanggal(value) {
  if (!value) return ''
  const raw = String(value).slice(0, 10)
  const date = new Date(raw + 'T00:00:00')
  if (Number.isNaN(date.getTime())) return raw
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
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

async function loadDisposisi() {
  try {
    const res = await supabase.from('disposisi').select('id_disposisi')
    const rows = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
    return rows.length
  } catch {
    return 0
  }
}

function Metric({ href, color, label, value, mark }) {
  return (
    <Link to={href} className="eo-metric" style={{ background: color }}>
      <span className="eo-mark" aria-hidden="true">{mark}</span>
      <span className="eo-value">{value}</span>
      <span className="eo-label">{label}</span>
    </Link>
  )
}

function Panel({ title, href, rows, empty }) {
  return (
    <section className="eo-panel">
      <header>
        <h2>{title}</h2>
        <Link to={href}>Lihat semua</Link>
      </header>
      <div className="eo-list">
        {rows.length === 0 && <p className="eo-empty">{empty}</p>}
        {rows.slice(0, 6).map((row) => (
          <Link key={row.id_surat} to={href} className="eo-item">
            <strong>{row.perihal || row.nomor_surat || 'Tanpa perihal'}</strong>
            <small>{row.nomor_surat || '—'} · {formatTanggal(row.tgl_kirim || row.tgl_terima) || '—'}</small>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function Dashboard() {
  const [masuk, setMasuk] = useState([])
  const [keluar, setKeluar] = useState([])
  const [hsse, setHsse] = useState([])
  const [disposisi, setDisposisi] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let ignore = false
    async function load() {
      const [masukRows, keluarRows, hsseRows, disposisiCount] = await Promise.all([
        loadSurat('surat_masuk'),
        loadSurat('surat_keluar'),
        loadSurat('surat_hsse'),
        loadDisposisi(),
      ])
      if (ignore) return
      setMasuk(masukRows)
      setKeluar(keluarRows)
      setHsse(hsseRows)
      setDisposisi(disposisiCount)
      setReady(true)
    }
    load()
    return () => { ignore = true }
  }, [])

  const belum = masuk.filter((row) => row.status !== 'selesai').length
  const selesai = masuk.filter((row) => row.status === 'selesai').length
  const show = (n) => (ready ? n : '…')

  return (
    <div className="eo-dash">
      <style>{`
        .eo-dash { display: grid; gap: 16px; }
        .eo-metrics, .eo-panels { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .eo-metric {
          position: relative; min-height: 96px; border-radius: 4px; color: #fff;
          display: flex; align-items: center; justify-content: flex-end;
          padding: 22px 18px 18px; overflow: hidden; text-decoration: none;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
        }
        .eo-metric:hover { filter: brightness(1.05); }
        .eo-mark { position: absolute; left: 10px; bottom: -12px; font-size: 68px; line-height: 1; opacity: 0.22; }
        .eo-value { position: absolute; top: 10px; right: 16px; font-size: 28px; font-weight: 500; }
        .eo-label { position: relative; z-index: 1; font-size: 15px; font-weight: 600; text-align: right; max-width: 70%; }
        .eo-panel { background: #fff; border: 1px solid #e6e8ee; border-radius: 2px; min-height: 280px; display: flex; flex-direction: column; }
        .eo-panel header { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 12px 14px; border-bottom: 1px solid #eef0f4; }
        .eo-panel h2 { margin: 0; font-size: 13px; letter-spacing: 0.04em; color: #334155; font-weight: 700; }
        .eo-panel header a { font-size: 12px; }
        .eo-list { overflow: auto; max-height: 340px; }
        .eo-item { display: block; padding: 12px 14px; border-bottom: 1px solid #f3f5f8; text-decoration: none; color: #2563eb; }
        .eo-item strong { display: block; font-weight: 600; line-height: 1.35; }
        .eo-item small { display: block; margin-top: 4px; color: #94a3b8; }
        .eo-empty { margin: 0; padding: 28px 14px; text-align: center; color: #94a3b8; }
        @media (max-width: 980px) {
          .eo-metrics, .eo-panels { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="eo-metrics">
        <Metric href="/surat-masuk" color="#3b82f6" mark="✉" label="Surat Masuk Belum Selesai" value={show(belum)} />
        <Metric href="/surat-masuk" color="#ef5350" mark="⚑" label="Surat Sudah Ditindaklanjuti" value={show(selesai)} />
        <Metric href="/disposisi-masuk" color="#26c6da" mark="↺" label="Disposisi" value={show(disposisi)} />
      </div>

      <div className="eo-panels">
        <Panel title="SURAT MASUK TERBARU" href="/surat-masuk" rows={masuk} empty="Tidak ada surat masuk." />
        <Panel title="SURAT KELUAR TERBARU" href="/surat-keluar" rows={keluar} empty="Tidak ada surat keluar." />
        <Panel title="SURAT HSSE TERBARU" href="/surat-hsse" rows={hsse} empty="Tidak ada surat HSSE." />
      </div>
    </div>
  )
}

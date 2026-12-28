import { useEffect, useMemo, useState } from 'react'
import { supabase, suratFileUrl, uploadSuratPdf, removeSuratFile } from '../apiClient'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'
import NomorSuratLink from '../components/NomorSuratLink'

const emptyForm = { nomor_surat: '', tgl_kirim: '', tgl_terima: '', pengirim: '', penerima: '', perihal: '' }

const SORT_OPTIONS = [
  { value: 'terbaru', label: 'Terbaru' },
  { value: 'terlama', label: 'Terlama' },
  { value: 'nomor_asc', label: 'No. Surat A–Z' },
  { value: 'nomor_desc', label: 'No. Surat Z–A' },
  { value: 'tgl_terima_desc', label: 'Tgl Terima terbaru' },
  { value: 'tgl_terima_asc', label: 'Tgl Terima terlama' },
  { value: 'pengirim', label: 'Pengirim A–Z' },
  { value: 'status', label: 'Status' },
]

export default function SuratMasuk() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('semua')
  const [sortBy, setSortBy] = useState('terbaru')

  async function load() {
    setLoading(true)
    const { data } = await supabase.from('surat_masuk').select('*').order('id_surat', { ascending: false })
    setRows(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    let list = [...rows]
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter((r) =>
        [r.nomor_surat, r.pengirim, r.penerima, r.perihal]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      )
    }
    if (statusFilter !== 'semua') {
      list = list.filter((r) => r.status === statusFilter)
    }
    list.sort((a, b) => {
      switch (sortBy) {
        case 'terlama':
          return (a.id_surat || 0) - (b.id_surat || 0)
        case 'nomor_asc':
          return String(a.nomor_surat || '').localeCompare(String(b.nomor_surat || ''), 'id')
        case 'nomor_desc':
          return String(b.nomor_surat || '').localeCompare(String(a.nomor_surat || ''), 'id')
        case 'tgl_terima_desc':
          return String(b.tgl_terima || '').localeCompare(String(a.tgl_terima || ''))
        case 'tgl_terima_asc':
          return String(a.tgl_terima || '').localeCompare(String(b.tgl_terima || ''))
        case 'pengirim':
          return String(a.pengirim || '').localeCompare(String(b.pengirim || ''), 'id')
        case 'status':
          return String(a.status || '').localeCompare(String(b.status || ''))
        case 'terbaru':
        default:
          return (b.id_surat || 0) - (a.id_surat || 0)
      }
    })
    return list
  }, [rows, search, statusFilter, sortBy])

  function openAdd() {
    setForm(emptyForm)
    setFile(null)
    setErrorMsg('')
    setModal('add')
  }

  function openEdit(row) {
    setForm({
      nomor_surat: row.nomor_surat,
      tgl_kirim: row.tgl_kirim,
      tgl_terima: row.tgl_terima,
      pengirim: row.pengirim,
      penerima: row.penerima,
      perihal: row.perihal,
    })
    setFile(null)
    setErrorMsg('')
    setModal({ edit: row })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setErrorMsg('')
    try {
      if (modal === 'add') {
        const fileName = file ? await uploadSuratPdf(file) : null
        const { error } = await supabase
          .from('surat_masuk')
          .insert({ ...form, file_surat: fileName, status: 'proses' })
        if (error) throw error
      } else {
        const row = modal.edit
        const payload = { ...form }
        let oldFileToRemove = null
        if (file) {
          payload.file_surat = await uploadSuratPdf(file)
          oldFileToRemove = row.file_surat
        }
        const { error } = await supabase.from('surat_masuk').update(payload).eq('id_surat', row.id_surat)
        if (error) throw error
        if (oldFileToRemove) await removeSuratFile(oldFileToRemove)
      }
      setModal(null)
      load()
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(row) {
    if (!confirm(`Hapus surat masuk "${row.nomor_surat}"?`)) return
    const { error } = await supabase.from('surat_masuk').delete().eq('id_surat', row.id_surat)
    if (!error) {
      await removeSuratFile(row.file_surat)
      load()
    }
  }

  async function handleToggleStatus(row) {
    const next = row.status === 'selesai' ? 'proses' : 'selesai'
    const label = next === 'selesai' ? 'tandai selesai' : 'kembalikan ke proses'
    if (!confirm(`Yakin ingin ${label} surat "${row.nomor_surat}"?`)) return
    const { error } = await supabase
      .from('surat_masuk')
      .update({ status: next })
      .eq('id_surat', row.id_surat)
    if (!error) load()
  }

  return (
    <div>
      <div className="page-header">
        <h1>Surat Masuk</h1>
        <button type="button" className="btn btn-primary" onClick={openAdd}>+ Tambah Surat</button>
      </div>

      <div className="toolbar">
        <input
          className="toolbar-search"
          type="search"
          placeholder="Cari nomor, pengirim, perihal…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="year-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="semua">Semua status</option>
          <option value="proses">Proses</option>
          <option value="selesai">Selesai</option>
        </select>
        <select className="year-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>Urut: {o.label}</option>
          ))}
        </select>
        <span className="toolbar-count">{filtered.length} dari {rows.length}</span>
      </div>

      <div className="table-wrap table-wrap-scroll">
        <table className="table-sticky-actions">
          <thead>
            <tr>
              <th>No. Surat</th><th>Tgl Kirim</th><th>Tgl Terima</th><th>Pengirim</th>
              <th>Penerima</th><th>Perihal</th><th>Status</th><th>File</th>
              <th className="th-actions">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={9}><div className="loading-state">Memuat data surat masuk…</div></td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={9}>
                  <div className="empty-state">
                    {rows.length === 0
                      ? 'Belum ada surat masuk. Klik “+ Tambah Surat” untuk menambahkan.'
                      : 'Tidak ada data yang cocok dengan filter.'}
                  </div>
                </td>
              </tr>
            )}
            {filtered.map((row, idx) => (
              <tr
                key={row.id_surat}
                style={{
                  background: row.status === 'selesai'
                    ? 'rgba(16, 185, 129, 0.08)'
                    : idx % 2 === 0
                      ? 'rgba(14, 165, 233, 0.05)'
                      : 'rgba(99, 102, 241, 0.04)'
                }}
              >
                <td><NomorSuratLink nomor={row.nomor_surat} fileName={row.file_surat} /></td>
                <td>{row.tgl_kirim}</td>
                <td>{row.tgl_terima}</td>
                <td>{row.pengirim}</td>
                <td>{row.penerima}</td>
                <td className="td-perihal">{row.perihal}</td>
                <td><StatusBadge status={row.status} /></td>
                <td>
                  {row.file_surat ? (
                    <a className="file-link" href={suratFileUrl(row.file_surat)} target="_blank" rel="noreferrer">Lihat PDF</a>
                  ) : (
                    <span className="muted-text">—</span>
                  )}
                </td>
                <td className="row-actions td-actions">
                  <button
                    type="button"
                    className={`btn btn-sm ${row.status === 'selesai' ? '' : 'btn-success'}`}
                    onClick={() => handleToggleStatus(row)}
                    title={row.status === 'selesai' ? 'Kembalikan ke proses' : 'Tandai selesai'}
                  >
                    {row.status === 'selesai' ? 'Proses' : 'Selesai'}
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => openEdit(row)}>Ubah</button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(row)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'add' ? 'Tambah Surat Masuk' : 'Ubah Surat Masuk'} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit} className="form-grid">
            {errorMsg && <div className="alert alert-error">{errorMsg}</div>}
            <label>Nomor Surat</label>
            <input required value={form.nomor_surat} onChange={(e) => setForm({ ...form, nomor_surat: e.target.value })} />
            <label>Tanggal Kirim</label>
            <input type="date" required value={form.tgl_kirim} onChange={(e) => setForm({ ...form, tgl_kirim: e.target.value })} />
            <label>Tanggal Terima</label>
            <input type="date" required value={form.tgl_terima} onChange={(e) => setForm({ ...form, tgl_terima: e.target.value })} />
            <label>Pengirim</label>
            <input required value={form.pengirim} onChange={(e) => setForm({ ...form, pengirim: e.target.value })} />
            <label>Penerima</label>
            <input required value={form.penerima} onChange={(e) => setForm({ ...form, penerima: e.target.value })} />
            <label>Perihal</label>
            <input required value={form.perihal} onChange={(e) => setForm({ ...form, perihal: e.target.value })} />
            <label>File Surat (PDF) — opsional{modal !== 'add' ? ', kosongkan bila tidak diganti' : ''}</label>
            <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0] ?? null)} />
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}

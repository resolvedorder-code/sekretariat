import { useEffect, useState } from 'react'
import { supabase } from '../apiClient'
import Modal from '../components/Modal'
import { categoryColor, categoryStyle } from '../categoryColors'

const emptyKategoriForm = {
  nama_kategori: '',
  kode: '',
  format_nomor: '{nomor}/{kode}/{bulan_romawi}/{tahun}',
  panjang_nomor: 3,
  reset_tahunan: true,
  counter: 0,
}

const emptyTujuanForm = { nama_tujuan: '', keterangan: '' }

const PLACEHOLDER_HELP = [
  ['{nomor}', 'angka urut otomatis (di-padding sesuai "Panjang Nomor")'],
  ['{kode}', 'kode kategori, mis. "UND"'],
  ['{bulan}', 'bulan berjalan, 2 digit, mis. "09"'],
  ['{bulan_romawi}', 'bulan berjalan angka romawi, mis. "IX"'],
  ['{tahun}', 'tahun berjalan, 4 digit'],
]

function previewNomor(row) {
  const now = new Date()
  const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][now.getMonth() + 1]
  const nextCounter = row.reset_tahunan
    && row.reset_tahun_terakhir != null
    && Number(row.reset_tahun_terakhir) !== now.getFullYear()
    ? 1
    : (row.counter || 0) + 1
  return row.format_nomor
    .replaceAll('{nomor}', String(nextCounter).padStart(row.panjang_nomor, '0'))
    .replaceAll('{kode}', row.kode)
    .replaceAll('{bulan_romawi}', roman)
    .replaceAll('{bulan}', String(now.getMonth() + 1).padStart(2, '0'))
    .replaceAll('{tahun}', String(now.getFullYear()))
}

function NamaMaster({ table, idCol, title, hint }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [nama, setNama] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    const { data } = await supabase.from(table).select('*').order('nama', { ascending: true })
    setRows(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function openAdd() {
    setNama('')
    setError('')
    setModal('add')
  }

  function openEdit(row) {
    setNama(row.nama || '')
    setError('')
    setModal({ edit: row })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const clean = nama.trim()
      if (!clean) throw new Error('Nama wajib diisi.')
      if (modal === 'add') {
        const { error: insertError } = await supabase.from(table).insert({ nama: clean })
        if (insertError) throw insertError
      } else {
        const { error: updateError } = await supabase.from(table).update({ nama: clean }).eq(idCol, modal.edit[idCol])
        if (updateError) throw updateError
      }
      setModal(null)
      load()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(row) {
    if (!confirm(`Hapus "${row.nama}"?`)) return
    const { error: deleteError } = await supabase.from(table).delete().eq(idCol, row[idCol])
    if (deleteError) {
      alert(deleteError.message || 'Gagal menghapus')
      return
    }
    load()
  }

  return (
    <>
      <div className="page-header section-header-spaced">
        <h2 className="section-title">{title}</h2>
        <button className="btn btn-primary" onClick={openAdd}>+ Tambah</button>
      </div>
      <p className="hint-text">{hint}</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Nama</th><th></th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={2}>Memuat…</td></tr>}
            {!loading && rows.length === 0 && <tr><td colSpan={2}>Belum ada data.</td></tr>}
            {rows.map((row) => (
              <tr key={row[idCol]}>
                <td>{row.nama}</td>
                <td className="row-actions td-actions">
                  <button type="button" className="btn btn-sm" onClick={() => openEdit(row)}>Ubah</button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(row)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={modal === 'add' ? `Tambah ${title}` : `Ubah ${title}`} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit} className="form-grid">
            {error && <div className="alert alert-error">{error}</div>}
            <label>Nama</label>
            <input required value={nama} onChange={(e) => setNama(e.target.value)} />
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan'}</button>
          </form>
        </Modal>
      )}
    </>
  )
}

export default function Pengaturan() {
  // --- Kategori & nomor surat ---
  const [kategoriRows, setKategoriRows] = useState([])
  const [kategoriLoading, setKategoriLoading] = useState(true)
  const [kategoriModal, setKategoriModal] = useState(null) // 'add' | { edit: row }
  const [kategoriForm, setKategoriForm] = useState(emptyKategoriForm)
  const [kategoriSaving, setKategoriSaving] = useState(false)
  const [kategoriError, setKategoriError] = useState('')

  // --- Tujuan surat ---
  const [tujuanRows, setTujuanRows] = useState([])
  const [tujuanLoading, setTujuanLoading] = useState(true)
  const [tujuanModal, setTujuanModal] = useState(null)
  const [tujuanForm, setTujuanForm] = useState(emptyTujuanForm)
  const [tujuanSaving, setTujuanSaving] = useState(false)
  const [tujuanError, setTujuanError] = useState('')

  const [hsseRows, setHsseRows] = useState([])
  const [hsseLoading, setHsseLoading] = useState(true)
  const [hsseModal, setHsseModal] = useState(null)
  const [hsseForm, setHsseForm] = useState(emptyKategoriForm)
  const [hsseSaving, setHsseSaving] = useState(false)
  const [hsseError, setHsseError] = useState('')

  const [tujuanHsseRows, setTujuanHsseRows] = useState([])
  const [tujuanHsseLoading, setTujuanHsseLoading] = useState(true)
  const [tujuanHsseModal, setTujuanHsseModal] = useState(null)
  const [tujuanHsseForm, setTujuanHsseForm] = useState(emptyTujuanForm)
  const [tujuanHsseSaving, setTujuanHsseSaving] = useState(false)
  const [tujuanHsseError, setTujuanHsseError] = useState('')

  async function loadKategori() {
    setKategoriLoading(true)
    const { data } = await supabase.from('kategori_surat_keluar').select('*').order('nama_kategori', { ascending: true })
    setKategoriRows(data ?? [])
    setKategoriLoading(false)
  }

  async function loadTujuan() {
    setTujuanLoading(true)
    const { data } = await supabase.from('tujuan_surat').select('*').order('nama_tujuan', { ascending: true })
    setTujuanRows(data ?? [])
    setTujuanLoading(false)
  }

  useEffect(() => {
    loadKategori()
    loadTujuan()
    loadHsse()
    loadTujuanHsse()
  }, [])

  // --- Kategori handlers ---

  function openAddKategori() {
    setKategoriForm(emptyKategoriForm)
    setKategoriError('')
    setKategoriModal('add')
  }

  function openEditKategori(row) {
    setKategoriForm({
      nama_kategori: row.nama_kategori,
      kode: row.kode,
      format_nomor: row.format_nomor,
      panjang_nomor: row.panjang_nomor,
      reset_tahunan: row.reset_tahunan,
      counter: row.counter,
    })
    setKategoriError('')
    setKategoriModal({ edit: row })
  }

  async function handleKategoriSubmit(e) {
    e.preventDefault()
    setKategoriSaving(true)
    setKategoriError('')
    try {
      if (!kategoriForm.nama_kategori || !kategoriForm.kode || !kategoriForm.format_nomor) {
        throw new Error('Nama kategori, kode, dan format nomor wajib diisi.')
      }
      const payload = {
        nama_kategori: kategoriForm.nama_kategori,
        kode: kategoriForm.kode,
        format_nomor: kategoriForm.format_nomor,
        panjang_nomor: Number(kategoriForm.panjang_nomor) || 3,
        reset_tahunan: kategoriForm.reset_tahunan,
        counter: Number(kategoriForm.counter) || 0,
        // Tandai tahun berjalan agar reset tahunan tidak menimpa
        // "Nomor Terakhir" yang baru saja di-set manual
        reset_tahun_terakhir: new Date().getFullYear(),
      }
      if (kategoriModal === 'add') {
        const { error } = await supabase.from('kategori_surat_keluar').insert(payload)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('kategori_surat_keluar')
          .update(payload)
          .eq('id_kategori', kategoriModal.edit.id_kategori)
        if (error) throw error
      }
      setKategoriModal(null)
      loadKategori()
    } catch (err) {
      setKategoriError(err.message)
    } finally {
      setKategoriSaving(false)
    }
  }

  async function handleDeleteKategori(row) {
    if (!confirm(`Hapus kategori "${row.nama_kategori}"? Surat keluar yang sudah pakai kategori ini tidak akan terhapus.`)) return
    const { error } = await supabase.from('kategori_surat_keluar').delete().eq('id_kategori', row.id_kategori)
    if (error) {
      alert(error.message)
      return
    }
    loadKategori()
  }

  async function loadHsse() {
    setHsseLoading(true)
    const { data } = await supabase.from('kategori_surat_hsse').select('*').order('nama_kategori', { ascending: true })
    setHsseRows(data ?? [])
    setHsseLoading(false)
  }

  async function loadTujuanHsse() {
    setTujuanHsseLoading(true)
    const { data } = await supabase.from('tujuan_surat_hsse').select('*').order('nama_tujuan', { ascending: true })
    setTujuanHsseRows(data ?? [])
    setTujuanHsseLoading(false)
  }

  function openAddHsse() {
    setHsseForm({ ...emptyKategoriForm, format_nomor: '{kode}/{nomor}/{bulan_romawi}/{tahun}', panjang_nomor: 4 })
    setHsseError('')
    setHsseModal('add')
  }

  function openEditHsse(row) {
    setHsseForm({
      nama_kategori: row.nama_kategori,
      kode: row.kode,
      format_nomor: row.format_nomor,
      panjang_nomor: row.panjang_nomor,
      reset_tahunan: row.reset_tahunan,
      counter: row.counter,
    })
    setHsseError('')
    setHsseModal({ edit: row })
  }

  async function handleHsseSubmit(e) {
    e.preventDefault()
    setHsseSaving(true)
    setHsseError('')
    try {
      if (!hsseForm.nama_kategori || !hsseForm.kode || !hsseForm.format_nomor) {
        throw new Error('Nama kategori, kode, dan format nomor wajib diisi.')
      }
      const payload = {
        nama_kategori: hsseForm.nama_kategori,
        kode: hsseForm.kode,
        format_nomor: hsseForm.format_nomor,
        panjang_nomor: Number(hsseForm.panjang_nomor) || 4,
        reset_tahunan: hsseForm.reset_tahunan,
        counter: Number(hsseForm.counter) || 0,
        reset_tahun_terakhir: new Date().getFullYear(),
      }
      if (hsseModal === 'add') {
        const { error } = await supabase.from('kategori_surat_hsse').insert(payload)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('kategori_surat_hsse')
          .update(payload)
          .eq('id_kategori', hsseModal.edit.id_kategori)
        if (error) throw error
      }
      setHsseModal(null)
      loadHsse()
    } catch (err) {
      setHsseError(err.message)
    } finally {
      setHsseSaving(false)
    }
  }

  async function handleDeleteHsse(row) {
    if (!confirm(`Hapus kategori HSSE "${row.nama_kategori}"?`)) return
    const { error } = await supabase.from('kategori_surat_hsse').delete().eq('id_kategori', row.id_kategori)
    if (error) {
      alert(error.message)
      return
    }
    loadHsse()
  }

  function openAddTujuanHsse() {
    setTujuanHsseForm(emptyTujuanForm)
    setTujuanHsseError('')
    setTujuanHsseModal('add')
  }

  function openEditTujuanHsse(row) {
    setTujuanHsseForm({ nama_tujuan: row.nama_tujuan, keterangan: row.keterangan ?? '' })
    setTujuanHsseError('')
    setTujuanHsseModal({ edit: row })
  }

  async function handleTujuanHsseSubmit(e) {
    e.preventDefault()
    setTujuanHsseSaving(true)
    setTujuanHsseError('')
    try {
      if (!tujuanHsseForm.nama_tujuan) throw new Error('Nama tujuan wajib diisi.')
      const payload = { nama_tujuan: tujuanHsseForm.nama_tujuan }
      if (tujuanHsseModal === 'add') {
        const { error } = await supabase.from('tujuan_surat_hsse').insert(payload)
        if (error) throw error
      } else {
        const { error } = await supabase.from('tujuan_surat_hsse').update(payload).eq('id_tujuan', tujuanHsseModal.edit.id_tujuan)
        if (error) throw error
      }
      setTujuanHsseModal(null)
      loadTujuanHsse()
    } catch (err) {
      setTujuanHsseError(err.message)
    } finally {
      setTujuanHsseSaving(false)
    }
  }

  async function handleDeleteTujuanHsse(row) {
    if (!confirm(`Hapus tujuan HSSE "${row.nama_tujuan}"?`)) return
    const { error } = await supabase.from('tujuan_surat_hsse').delete().eq('id_tujuan', row.id_tujuan)
    if (error) {
      alert(error.message)
      return
    }
    loadTujuanHsse()
  }

  // --- Tujuan handlers ---

  function openAddTujuan() {
    setTujuanForm(emptyTujuanForm)
    setTujuanError('')
    setTujuanModal('add')
  }

  function openEditTujuan(row) {
    setTujuanForm({ nama_tujuan: row.nama_tujuan, keterangan: row.keterangan ?? '' })
    setTujuanError('')
    setTujuanModal({ edit: row })
  }

  async function handleTujuanSubmit(e) {
    e.preventDefault()
    setTujuanSaving(true)
    setTujuanError('')
    try {
      if (!tujuanForm.nama_tujuan) throw new Error('Nama tujuan wajib diisi.')
      const payload = { nama_tujuan: tujuanForm.nama_tujuan, keterangan: tujuanForm.keterangan || null }
      if (tujuanModal === 'add') {
        const { error } = await supabase.from('tujuan_surat').insert(payload)
        if (error) throw error
      } else {
        const { error } = await supabase.from('tujuan_surat').update(payload).eq('id_tujuan', tujuanModal.edit.id_tujuan)
        if (error) throw error
      }
      setTujuanModal(null)
      loadTujuan()
    } catch (err) {
      setTujuanError(err.message)
    } finally {
      setTujuanSaving(false)
    }
  }

  async function handleDeleteTujuan(row) {
    if (!confirm(`Hapus tujuan "${row.nama_tujuan}" dari daftar? Surat keluar yang sudah memakainya tidak akan berubah.`)) return
    const { error } = await supabase.from('tujuan_surat').delete().eq('id_tujuan', row.id_tujuan)
    if (error) {
      alert(error.message)
      return
    }
    loadTujuan()
  }

  return (
    <div>
      <h1>Pengaturan</h1>

      {/* ================= Kategori & Nomor Surat ================= */}
      <div className="page-header">
        <h2 className="section-title">Kategori &amp; Nomor Surat Keluar</h2>
        <button className="btn btn-primary" onClick={openAddKategori}>+ Tambah Kategori</button>
      </div>

      <p className="hint-text">
        Setiap kategori punya penomoran otomatis sendiri. Saat menambah surat keluar,
        pilih kategorinya dan nomor surat akan dibuat otomatis sesuai format di bawah.
      </p>

      <div className="table-wrap table-wrap-scroll">
        <table className="table-sticky-actions">
          <thead>
            <tr>
              <th>Kategori</th>
              <th>Kode</th>
              <th>Format Nomor</th>
              <th>Digit</th>
              <th>Reset/Thn</th>
              <th>No. Terakhir</th>
              <th>No. Berikutnya</th>
              <th className="th-actions">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {kategoriLoading && <tr><td colSpan={8}>Memuat…</td></tr>}
            {!kategoriLoading && kategoriRows.length === 0 && <tr><td colSpan={8}>Belum ada kategori.</td></tr>}
            {kategoriRows.map((row) => {
              const c = categoryColor(row.nama_kategori)
              return (
              <tr key={row.id_kategori} style={{ background: c.soft }}>
                <td><span className="badge-kategori" style={categoryStyle(row.nama_kategori)}>{row.nama_kategori}</span></td>
                <td>{row.kode}</td>
                <td><code className="format-code">{row.format_nomor}</code></td>
                <td>{row.panjang_nomor}</td>
                <td>{row.reset_tahunan ? 'Ya' : 'Tidak'}</td>
                <td>{row.counter}</td>
                <td><code className="format-code">{previewNomor(row)}</code></td>
                <td className="row-actions td-actions" style={{ background: c.soft }}>
                  <button type="button" className="btn btn-sm" onClick={() => openEditKategori(row)}>Ubah</button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteKategori(row)}>Hapus</button>
                </td>
              </tr>
            )})}
          </tbody>
        </table>
      </div>

      {kategoriModal && (
        <Modal title={kategoriModal === 'add' ? 'Tambah Kategori' : 'Ubah Kategori'} onClose={() => setKategoriModal(null)}>
          <form onSubmit={handleKategoriSubmit} className="form-grid">
            {kategoriError && <div className="alert alert-error">{kategoriError}</div>}
            <label>Nama Kategori</label>
            <input required value={kategoriForm.nama_kategori} onChange={(e) => setKategoriForm({ ...kategoriForm, nama_kategori: e.target.value })} placeholder="mis. Undangan" />
            <label>Kode</label>
            <input required value={kategoriForm.kode} onChange={(e) => setKategoriForm({ ...kategoriForm, kode: e.target.value })} placeholder="mis. UND" />
            <label>Format Nomor</label>
            <input required value={kategoriForm.format_nomor} onChange={(e) => setKategoriForm({ ...kategoriForm, format_nomor: e.target.value })} />
            <div className="placeholder-help">
              {PLACEHOLDER_HELP.map(([tag, desc]) => (
                <div key={tag}><code>{tag}</code> — {desc}</div>
              ))}
            </div>
            <label>Panjang Nomor (jumlah digit, diisi angka 0 di depan)</label>
            <input type="number" min={1} max={10} required value={kategoriForm.panjang_nomor} onChange={(e) => setKategoriForm({ ...kategoriForm, panjang_nomor: e.target.value })} />
            <label>Nomor Terakhir</label>
            <input type="number" min={0} required value={kategoriForm.counter} onChange={(e) => setKategoriForm({ ...kategoriForm, counter: e.target.value })} />
            <div className="hint-text">
              Nomor surat berikutnya akan memakai angka ini + 1 (misalnya diisi 6 maka nomor
              berikutnya adalah 007). Ubah nilai ini kalau perlu mulai/melompat dari nomor tertentu.
              Kalau "Reset Tahunan" aktif dan tahun sudah berganti, nilai ini akan otomatis
              direset ke 1 saat nomor berikutnya dibuat, terlepas dari angka yang diisi di sini.
            </div>
            <label className="checkbox-label">
              <input type="checkbox" checked={kategoriForm.reset_tahunan} onChange={(e) => setKategoriForm({ ...kategoriForm, reset_tahunan: e.target.checked })} />
              Reset nomor ke 1 setiap tahun baru
            </label>
            <button className="btn btn-primary" type="submit" disabled={kategoriSaving}>{kategoriSaving ? 'Menyimpan…' : 'Simpan'}</button>
          </form>
        </Modal>
      )}

      <div className="page-header section-header-spaced">
        <h2 className="section-title">Kategori & Nomor Surat HSSE</h2>
        <button className="btn btn-primary" onClick={openAddHsse}>+ Tambah Kategori HSSE</button>
      </div>

      <p className="hint-text">
        Format nomor Surat HSSE diatur di sini, terpisah dari surat keluar.
        Placeholder: {'{nomor}'}, {'{kode}'}, {'{bulan}'}, {'{bulan_romawi}'}, {'{tahun}'}.
      </p>

      <div className="table-wrap table-wrap-scroll">
        <table className="table-sticky-actions">
          <thead>
            <tr>
              <th>Kategori</th>
              <th>Kode</th>
              <th>Format Nomor</th>
              <th>Digit</th>
              <th>Reset/Thn</th>
              <th>No. Terakhir</th>
              <th>No. Berikutnya</th>
              <th className="th-actions">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {hsseLoading && <tr><td colSpan={8}>Memuat…</td></tr>}
            {!hsseLoading && hsseRows.length === 0 && <tr><td colSpan={8}>Belum ada kategori HSSE.</td></tr>}
            {hsseRows.map((row) => {
              const c = categoryColor(row.nama_kategori)
              return (
              <tr key={row.id_kategori} style={{ background: c.soft }}>
                <td><span className="badge-kategori" style={categoryStyle(row.nama_kategori)}>{row.nama_kategori}</span></td>
                <td>{row.kode}</td>
                <td><code className="format-code">{row.format_nomor}</code></td>
                <td>{row.panjang_nomor}</td>
                <td>{row.reset_tahunan ? 'Ya' : 'Tidak'}</td>
                <td>{row.counter}</td>
                <td><code className="format-code">{previewNomor(row)}</code></td>
                <td className="row-actions td-actions" style={{ background: c.soft }}>
                  <button type="button" className="btn btn-sm" onClick={() => openEditHsse(row)}>Ubah</button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteHsse(row)}>Hapus</button>
                </td>
              </tr>
            )})}
          </tbody>
        </table>
      </div>

      {hsseModal && (
        <Modal title={hsseModal === 'add' ? 'Tambah Kategori HSSE' : 'Ubah Kategori HSSE'} onClose={() => setHsseModal(null)}>
          <form onSubmit={handleHsseSubmit} className="form-grid">
            {hsseError && <div className="alert alert-error">{hsseError}</div>}
            <label>Nama Kategori</label>
            <input required value={hsseForm.nama_kategori} onChange={(e) => setHsseForm({ ...hsseForm, nama_kategori: e.target.value })} placeholder="mis. Inspeksi" />
            <label>Kode</label>
            <input required value={hsseForm.kode} onChange={(e) => setHsseForm({ ...hsseForm, kode: e.target.value })} placeholder="mis. HSSE" />
            <label>Format Nomor</label>
            <input required value={hsseForm.format_nomor} onChange={(e) => setHsseForm({ ...hsseForm, format_nomor: e.target.value })} />
            <div className="placeholder-help">
              {PLACEHOLDER_HELP.map(([tag, desc]) => (
                <div key={tag}><code>{tag}</code> — {desc}</div>
              ))}
            </div>
            <label>Panjang Nomor</label>
            <input type="number" min={1} max={10} required value={hsseForm.panjang_nomor} onChange={(e) => setHsseForm({ ...hsseForm, panjang_nomor: e.target.value })} />
            <label>Nomor Terakhir</label>
            <input type="number" min={0} required value={hsseForm.counter} onChange={(e) => setHsseForm({ ...hsseForm, counter: e.target.value })} />
            <label className="checkbox-label">
              <input type="checkbox" checked={hsseForm.reset_tahunan} onChange={(e) => setHsseForm({ ...hsseForm, reset_tahunan: e.target.checked })} />
              Reset nomor ke 1 setiap tahun baru
            </label>
            <button className="btn btn-primary" type="submit" disabled={hsseSaving}>{hsseSaving ? 'Menyimpan…' : 'Simpan'}</button>
          </form>
        </Modal>
      )}

      <div className="page-header section-header-spaced">
        <h2 className="section-title">Tujuan Surat HSSE</h2>
        <button className="btn btn-primary" onClick={openAddTujuanHsse}>+ Tambah Tujuan HSSE</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Nama Tujuan</th><th></th></tr></thead>
          <tbody>
            {tujuanHsseLoading && <tr><td colSpan={2}>Memuat…</td></tr>}
            {!tujuanHsseLoading && tujuanHsseRows.length === 0 && <tr><td colSpan={2}>Belum ada tujuan HSSE.</td></tr>}
            {tujuanHsseRows.map((row) => (
              <tr key={row.id_tujuan}>
                <td>{row.nama_tujuan}</td>
                <td className="row-actions td-actions">
                  <button type="button" className="btn btn-sm" onClick={() => openEditTujuanHsse(row)}>Ubah</button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteTujuanHsse(row)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tujuanHsseModal && (
        <Modal title={tujuanHsseModal === 'add' ? 'Tambah Tujuan HSSE' : 'Ubah Tujuan HSSE'} onClose={() => setTujuanHsseModal(null)}>
          <form onSubmit={handleTujuanHsseSubmit} className="form-grid">
            {tujuanHsseError && <div className="alert alert-error">{tujuanHsseError}</div>}
            <label>Nama Tujuan</label>
            <input required value={tujuanHsseForm.nama_tujuan} onChange={(e) => setTujuanHsseForm({ ...tujuanHsseForm, nama_tujuan: e.target.value })} />
            <button className="btn btn-primary" type="submit" disabled={tujuanHsseSaving}>{tujuanHsseSaving ? 'Menyimpan…' : 'Simpan'}</button>
          </form>
        </Modal>
      )}

      {/* ================= Tujuan Surat ================= */}
      <div className="page-header section-header-spaced">
        <h2 className="section-title">Tujuan Surat</h2>
        <button className="btn btn-primary" onClick={openAddTujuan}>+ Tambah Tujuan</button>
      </div>

      <p className="hint-text">
        Daftar tujuan ini dipakai di Surat Keluar dan Surat HSSE.
      </p>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Nama Tujuan</th><th>Keterangan</th><th></th></tr></thead>
          <tbody>
            {tujuanLoading && <tr><td colSpan={3}>Memuat…</td></tr>}
            {!tujuanLoading && tujuanRows.length === 0 && <tr><td colSpan={3}>Belum ada tujuan tersimpan.</td></tr>}
            {tujuanRows.map((row) => (
              <tr key={row.id_tujuan}>
                <td>{row.nama_tujuan}</td>
                <td>{row.keterangan || '—'}</td>
                <td className="row-actions td-actions">
                  <button type="button" className="btn btn-sm" onClick={() => openEditTujuan(row)}>Ubah</button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteTujuan(row)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tujuanModal && (
        <Modal title={tujuanModal === 'add' ? 'Tambah Tujuan' : 'Ubah Tujuan'} onClose={() => setTujuanModal(null)}>
          <form onSubmit={handleTujuanSubmit} className="form-grid">
            {tujuanError && <div className="alert alert-error">{tujuanError}</div>}
            <label>Nama Tujuan</label>
            <input required value={tujuanForm.nama_tujuan} onChange={(e) => setTujuanForm({ ...tujuanForm, nama_tujuan: e.target.value })} placeholder="mis. Dinas Pendidikan Kota Jakarta" />
            <label>Keterangan (opsional)</label>
            <input value={tujuanForm.keterangan} onChange={(e) => setTujuanForm({ ...tujuanForm, keterangan: e.target.value })} placeholder="mis. alamat atau catatan lain" />
            <button className="btn btn-primary" type="submit" disabled={tujuanSaving}>{tujuanSaving ? 'Menyimpan…' : 'Simpan'}</button>
          </form>
        </Modal>
      )}

      <NamaMaster
        table="penyusun"
        idCol="id_penyusun"
        title="Penyusun HSSE"
        hint="Nama di sini muncul sebagai pilihan penyusun saat membuat Surat HSSE. Boleh dipilih lebih dari satu orang."
      />
      <NamaMaster
        table="persetujuan"
        idCol="id_persetujuan"
        title="Persetujuan HSSE"
        hint="Nama di sini muncul sebagai pilihan persetujuan saat membuat Surat HSSE. Boleh dipilih lebih dari satu orang."
      />
    </div>
  )
}

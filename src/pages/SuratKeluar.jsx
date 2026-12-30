import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, suratFileUrl, uploadSuratPdf, removeSuratFile } from '../apiClient'
import Modal from '../components/Modal'
import NomorSuratLink from '../components/NomorSuratLink'

/** Palet Vibrant Corporate — hanya halaman Surat Keluar */
const CORPORATE = [
  { solid: '#0072C6', text: '#084E86', bg: '#E5F2FB', border: '#7EB6E0', soft: '#F3F9FD' },
  { solid: '#F5A300', text: '#8A5B00', bg: '#FFF4D6', border: '#F0C35A', soft: '#FFFBF0' },
  { solid: '#FF5733', text: '#B43316', bg: '#FFE8E2', border: '#F5A08E', soft: '#FFF6F4' },
  { solid: '#1F9D55', text: '#146B3A', bg: '#E5F6EC', border: '#86C9A2', soft: '#F4FBF6' },
  { solid: '#6C3CE0', text: '#4A24A3', bg: '#EFE8FC', border: '#B79AEE', soft: '#F8F5FE' },
  { solid: '#0097A7', text: '#006974', bg: '#E0F6F8', border: '#7DCDD6', soft: '#F2FBFC' },
  { solid: '#D81B60', text: '#9C1246', bg: '#FCE4EC', border: '#E88AAB', soft: '#FEF6F8' },
  { solid: '#1A365D', text: '#1A365D', bg: '#E8EEF6', border: '#8AA0C2', soft: '#F4F7FB' },
]

function hashName(name) {
  const s = String(name || '')
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

function corporateColor(name) {
  return CORPORATE[hashName(name) % CORPORATE.length]
}

function corporateBadge(name) {
  const c = corporateColor(name)
  return { background: c.bg, color: c.text, borderColor: c.border }
}

const emptyForm = { id_kategori: '', nomor_surat: '', tgl_kirim: '', tujuan: '', perihal: '' }
const NEW_TUJUAN_VALUE = '__new__'

const SORT_OPTIONS = [
  { value: 'terbaru', label: 'Terbaru' },
  { value: 'terlama', label: 'Terlama' },
  { value: 'nomor_asc', label: 'No. Surat A–Z' },
  { value: 'nomor_desc', label: 'No. Surat Z–A' },
  { value: 'tgl_desc', label: 'Tgl Kirim terbaru' },
  { value: 'tgl_asc', label: 'Tgl Kirim terlama' },
  { value: 'kategori', label: 'Kategori A–Z' },
  { value: 'tujuan', label: 'Tujuan A–Z' },
]

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

/** Preview nomor berdasarkan tanggal surat (bukan hari ini) agar backdate akurat */
function previewNomor(kategori, tglKirim) {
  if (!kategori) return null
  const ref = tglKirim ? new Date(tglKirim + 'T12:00:00') : new Date()
  if (Number.isNaN(ref.getTime())) return null
  const month = ref.getMonth() + 1
  const year = ref.getFullYear()
  // Hanya preview-reset jika tahun terakhir SUDAH tercatat & berbeda
  const nextCounter =
    kategori.reset_tahunan
    && kategori.reset_tahun_terakhir != null
    && Number(kategori.reset_tahun_terakhir) !== year
      ? 1
      : (kategori.counter || 0) + 1
  return kategori.format_nomor
    .replaceAll('{nomor}', String(nextCounter).padStart(kategori.panjang_nomor, '0'))
    .replaceAll('{kode}', kategori.kode)
    .replaceAll('{bulan_romawi}', ROMAN[month])
    .replaceAll('{bulan}', String(month).padStart(2, '0'))
    .replaceAll('{tahun}', String(year))
}

export default function SuratKeluar() {
  const [rows, setRows] = useState([])
  const [kategoriList, setKategoriList] = useState([])
  const [tujuanList, setTujuanList] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [file, setFile] = useState(null)
  const [useNewTujuan, setUseNewTujuan] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [search, setSearch] = useState('')
  const [kategoriFilter, setKategoriFilter] = useState('semua')
  const [sortBy, setSortBy] = useState('terbaru')

  async function load() {
    setLoading(true)
    const [{ data: suratData }, { data: kategoriData }, { data: tujuanData }] = await Promise.all([
      supabase
        .from('surat_keluar')
        .select('*, kategori:id_kategori(nama_kategori, kode)')
        .order('id_surat', { ascending: false }),
      supabase.from('kategori_surat_keluar').select('*').order('nama_kategori', { ascending: true }),
      supabase.from('tujuan_surat').select('*').order('nama_tujuan', { ascending: true }),
    ])
    setRows(suratData ?? [])
    setKategoriList(kategoriData ?? [])
    setTujuanList(tujuanData ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    let list = [...rows]
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter((r) =>
        [r.nomor_surat, r.tujuan, r.perihal, r.kategori?.nama_kategori]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      )
    }
    if (kategoriFilter !== 'semua') {
      list = list.filter((r) => String(r.id_kategori) === String(kategoriFilter))
    }
    list.sort((a, b) => {
      switch (sortBy) {
        case 'terlama':
          return (a.id_surat || 0) - (b.id_surat || 0)
        case 'nomor_asc':
          return String(a.nomor_surat || '').localeCompare(String(b.nomor_surat || ''), 'id')
        case 'nomor_desc':
          return String(b.nomor_surat || '').localeCompare(String(a.nomor_surat || ''), 'id')
        case 'tgl_desc':
          return String(b.tgl_kirim || '').localeCompare(String(a.tgl_kirim || ''))
        case 'tgl_asc':
          return String(a.tgl_kirim || '').localeCompare(String(b.tgl_kirim || ''))
        case 'kategori':
          return String(a.kategori?.nama_kategori || '').localeCompare(String(b.kategori?.nama_kategori || ''), 'id')
        case 'tujuan':
          return String(a.tujuan || '').localeCompare(String(b.tujuan || ''), 'id')
        case 'terbaru':
        default:
          return (b.id_surat || 0) - (a.id_surat || 0)
      }
    })
    return list
  }, [rows, search, kategoriFilter, sortBy])

  function openAdd() {
    setForm(emptyForm)
    setFile(null)
    setUseNewTujuan(false)
    setErrorMsg('')
    setModal('add')
  }

  function openEdit(row) {
    const matches = tujuanList.some((t) => t.nama_tujuan === row.tujuan)
    setForm({
      id_kategori: row.id_kategori ?? '',
      nomor_surat: row.nomor_surat,
      tgl_kirim: row.tgl_kirim,
      tujuan: row.tujuan,
      perihal: row.perihal,
    })
    setFile(null)
    setUseNewTujuan(!matches)
    setErrorMsg('')
    setModal({ edit: row })
  }

  const selectedKategori = kategoriList.find((k) => String(k.id_kategori) === String(form.id_kategori))

  async function ensureTujuanSaved(nama) {
    if (!nama) return
    try {
      await supabase.from('tujuan_surat').upsert({ nama_tujuan: nama }, { onConflict: 'nama_tujuan', ignoreDuplicates: true })
    } catch {
      // non-fatal
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setErrorMsg('')
    try {
      if (!form.tujuan) throw new Error('Tujuan surat wajib diisi.')
      if (!form.tgl_kirim) throw new Error('Tanggal kirim wajib diisi.')

      if (modal === 'add') {
        if (!form.id_kategori) throw new Error('Kategori surat wajib dipilih.')

        // Bulan/tahun nomor mengikuti tanggal surat (termasuk backdate)
        const { data: nomorSurat, error: nomorError } = await supabase.rpc('next_nomor_surat_keluar', {
          p_kategori_id: Number(form.id_kategori),
          p_tanggal: form.tgl_kirim,
        })
        if (nomorError) throw nomorError

        const fileName = file ? await uploadSuratPdf(file) : null
        const { error } = await supabase.from('surat_keluar').insert({
          id_kategori: Number(form.id_kategori),
          nomor_surat: nomorSurat,
          tgl_kirim: form.tgl_kirim,
          tujuan: form.tujuan,
          perihal: form.perihal,
          file_surat: fileName,
        })
        if (error) throw error
      } else {
        const row = modal.edit
        const payload = {
          id_kategori: form.id_kategori ? Number(form.id_kategori) : null,
          nomor_surat: form.nomor_surat,
          tgl_kirim: form.tgl_kirim,
          tujuan: form.tujuan,
          perihal: form.perihal,
        }
        let oldFileToRemove = null
        if (file) {
          payload.file_surat = await uploadSuratPdf(file)
          oldFileToRemove = row.file_surat
        }
        const { error } = await supabase.from('surat_keluar').update(payload).eq('id_surat', row.id_surat)
        if (error) throw error
        if (oldFileToRemove) await removeSuratFile(oldFileToRemove)
      }

      if (useNewTujuan) await ensureTujuanSaved(form.tujuan)

      setModal(null)
      load()
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(row) {
    if (!confirm(`Hapus surat keluar "${row.nomor_surat}"?`)) return
    const { error } = await supabase.from('surat_keluar').delete().eq('id_surat', row.id_surat)
    if (!error) {
      await removeSuratFile(row.file_surat)
      load()
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Surat Keluar</h1>
        <div className="row-actions">
          <Link className="btn" to="/pengaturan">Pengaturan</Link>
          <button type="button" className="btn btn-primary" onClick={openAdd}>+ Tambah Surat</button>
        </div>
      </div>

      <div className="toolbar">
        <input
          className="toolbar-search"
          type="search"
          placeholder="Cari nomor, tujuan, perihal…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="year-select" value={kategoriFilter} onChange={(e) => setKategoriFilter(e.target.value)}>
          <option value="semua">Semua kategori</option>
          {kategoriList.map((k) => (
            <option key={k.id_kategori} value={k.id_kategori}>{k.nama_kategori}</option>
          ))}
        </select>
        <select className="year-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>Urut: {o.label}</option>
          ))}
        </select>
        <span className="toolbar-count">{filtered.length} dari {rows.length}</span>
      </div>

      {kategoriList.length > 0 && (
        <div className="filter-chips">
          <button
            type="button"
            className={`chip${kategoriFilter === 'semua' ? ' chip-active' : ''}`}
            onClick={() => setKategoriFilter('semua')}
          >
            Semua
          </button>
          {kategoriList.map((k) => {
            const count = rows.filter((r) => String(r.id_kategori) === String(k.id_kategori)).length
            const c = corporateColor(k.nama_kategori)
            const active = String(kategoriFilter) === String(k.id_kategori)
            return (
              <button
                key={k.id_kategori}
                type="button"
                className={`chip${active ? ' chip-active' : ''}`}
                style={active
                  ? { background: c.solid, borderColor: c.solid, color: '#fff' }
                  : { background: c.bg, borderColor: c.border, color: c.text }}
                onClick={() => setKategoriFilter(String(k.id_kategori))}
              >
                <span className="chip-dot" style={{ background: active ? '#fff' : c.solid }} />
                {k.nama_kategori}
                <span className="chip-count" style={active
                  ? { background: 'rgba(255,255,255,0.22)', color: '#fff' }
                  : { background: c.soft, color: c.text }}>{count}</span>
              </button>
            )
          })}
        </div>
      )}

      <div className="table-wrap table-wrap-scroll">
        <style>{`
          .sk-pastel tbody tr.sk-a { background: #cfe8ff; }
          .sk-pastel tbody tr.sk-b { background: #ffe3cc; }
          .sk-pastel tbody tr.sk-a td,
          .sk-pastel tbody tr.sk-b td,
          .sk-pastel tbody tr.sk-a .td-perihal,
          .sk-pastel tbody tr.sk-b .td-perihal { color: #1e293b; }
          .sk-pastel tbody tr.sk-a .td-actions { background: #cfe8ff; }
          .sk-pastel tbody tr.sk-b .td-actions { background: #ffe3cc; }
          .sk-pastel tbody tr.sk-a:hover,
          .sk-pastel tbody tr.sk-a:hover .td-actions { background: #b9dbff; }
          .sk-pastel tbody tr.sk-b:hover,
          .sk-pastel tbody tr.sk-b:hover .td-actions { background: #ffd4b3; }
          .sk-pastel tbody a,
          .sk-pastel tbody .nomor-link,
          .sk-pastel tbody .file-link { color: #1d4ed8; text-shadow: none; }
          .sk-pastel tbody .muted-text { color: #64748b; }
        `}</style>
        <table className="table-sticky-actions sk-pastel">
          <thead>
            <tr>
              <th>No. Surat</th>
              <th>Kategori</th>
              <th>Tgl Kirim</th>
              <th>Tujuan</th>
              <th>Perihal</th>
              <th>File</th>
              <th className="th-actions">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7}><div className="loading-state">Memuat data surat keluar…</div></td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={7}>
                  <div className="empty-state">
                    {rows.length === 0
                      ? 'Belum ada surat keluar. Klik “+ Tambah Surat” untuk menambahkan.'
                      : 'Tidak ada data yang cocok dengan filter.'}
                  </div>
                </td>
              </tr>
            )}
            {filtered.map((row, idx) => {
              const katName = row.kategori?.nama_kategori
              const c = katName ? corporateColor(katName) : null
              const stripe = idx % 2 === 0 ? 'sk-a' : 'sk-b'
              return (
              <tr
                key={row.id_surat}
                className={stripe}
                style={c ? { boxShadow: `inset 4px 0 0 ${c.solid}` } : undefined}
              >
                <td><NomorSuratLink nomor={row.nomor_surat} fileName={row.file_surat} /></td>
                <td>
                  {katName ? (
                    <span className="badge-kategori" style={corporateBadge(katName)}>{katName}</span>
                  ) : '—'}
                </td>
                <td>{row.tgl_kirim}</td>
                <td>{row.tujuan}</td>
                <td className="td-perihal">{row.perihal}</td>
                <td>
                  {row.file_surat ? (
                    <a className="file-link" href={suratFileUrl(row.file_surat)} target="_blank" rel="noreferrer">Lihat PDF</a>
                  ) : (
                    <span className="muted-text">—</span>
                  )}
                </td>
                <td className="row-actions td-actions">
                  <button type="button" className="btn btn-sm" onClick={() => openEdit(row)}>Ubah</button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(row)}>Hapus</button>
                </td>
              </tr>
            )})}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'add' ? 'Tambah Surat Keluar' : 'Ubah Surat Keluar'} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit} className="form-grid">
            {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

            <label>Kategori Surat</label>
            <select required value={form.id_kategori} onChange={(e) => setForm({ ...form, id_kategori: e.target.value })}>
              <option value="">-- Pilih Kategori --</option>
              {kategoriList.map((k) => <option key={k.id_kategori} value={k.id_kategori}>{k.nama_kategori}</option>)}
            </select>
            {kategoriList.length === 0 && (
              <div className="hint-text">
                Belum ada kategori. Buat dulu di halaman <Link to="/pengaturan">Pengaturan</Link>.
              </div>
            )}

            <label>Tanggal Kirim</label>
            <input
              type="date"
              required
              value={form.tgl_kirim}
              onChange={(e) => setForm({ ...form, tgl_kirim: e.target.value })}
            />

            {modal === 'add' ? (
              selectedKategori && form.tgl_kirim && (
                <div className="hint-text">
                  Perkiraan nomor surat: <code>{previewNomor(selectedKategori, form.tgl_kirim)}</code>
                  <br />
                  <span className="muted-text">Bulan &amp; tahun mengikuti tanggal kirim (termasuk backdate).</span>
                </div>
              )
            ) : (
              <>
                <label>Nomor Surat</label>
                <input required value={form.nomor_surat} onChange={(e) => setForm({ ...form, nomor_surat: e.target.value })} />
              </>
            )}

            <label>Tujuan Surat</label>
            {!useNewTujuan ? (
              <>
                <select
                  required
                  value={tujuanList.some((t) => t.nama_tujuan === form.tujuan) ? form.tujuan : ''}
                  onChange={(e) => {
                    if (e.target.value === NEW_TUJUAN_VALUE) {
                      setUseNewTujuan(true)
                      setForm({ ...form, tujuan: '' })
                    } else {
                      setForm({ ...form, tujuan: e.target.value })
                    }
                  }}
                >
                  <option value="">-- Pilih Tujuan --</option>
                  {tujuanList.map((t) => <option key={t.id_tujuan} value={t.nama_tujuan}>{t.nama_tujuan}</option>)}
                  <option value={NEW_TUJUAN_VALUE}>+ Tambah tujuan baru…</option>
                </select>
              </>
            ) : (
              <>
                <input
                  required
                  autoFocus
                  value={form.tujuan}
                  onChange={(e) => setForm({ ...form, tujuan: e.target.value })}
                  placeholder="Ketik nama tujuan baru"
                />
                {tujuanList.length > 0 && (
                  <button type="button" className="btn btn-sm" onClick={() => { setUseNewTujuan(false); setForm({ ...form, tujuan: '' }) }}>
                    ← Pilih dari daftar
                  </button>
                )}
                <div className="hint-text">Tujuan baru ini akan otomatis ditambahkan ke daftar untuk dipakai lagi nanti.</div>
              </>
            )}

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

import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, suratFileUrl, uploadSuratPdf, removeSuratFile } from '../apiClient'
import Modal from '../components/Modal'
import NomorSuratLink from '../components/NomorSuratLink'
import { categoryColor, categoryStyle } from '../categoryColors'

const emptyForm = { id_kategori: '', nomor_surat: '', tgl_kirim: '', tujuan: '', perihal: '' }
const NEW_TUJUAN_VALUE = '__new__'
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

function previewNomor(kategori, tglKirim) {
  if (!kategori) return null
  const ref = tglKirim ? new Date(tglKirim + 'T12:00:00') : new Date()
  if (Number.isNaN(ref.getTime())) return null
  const month = ref.getMonth() + 1
  const year = ref.getFullYear()
  const nextCounter =
    kategori.reset_tahunan
    && kategori.reset_tahun_terakhir != null
    && Number(kategori.reset_tahun_terakhir) !== year
      ? 1
      : (kategori.counter || 0) + 1
  return String(kategori.format_nomor || '')
    .replaceAll('{nomor}', String(nextCounter).padStart(kategori.panjang_nomor || 3, '0'))
    .replaceAll('{kode}', kategori.kode || '')
    .replaceAll('{bulan_romawi}', ROMAN[month])
    .replaceAll('{bulan}', String(month).padStart(2, '0'))
    .replaceAll('{tahun}', String(year))
}

export default function SuratHSSE() {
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

  async function load() {
    setLoading(true)
    const [{ data: suratData, error: suratError }, { data: kategoriData }, { data: tujuanData }] = await Promise.all([
      supabase.from('surat_hsse').select('*').order('id_surat', { ascending: false }),
      supabase.from('kategori_surat_hsse').select('*').order('nama_kategori', { ascending: true }),
      supabase.from('tujuan_surat_hsse').select('*').order('nama_tujuan', { ascending: true }),
    ])
    if (suratError) setErrorMsg(suratError.message || 'Gagal memuat data')
    setRows(Array.isArray(suratData) ? suratData : [])
    setKategoriList(Array.isArray(kategoriData) ? kategoriData : [])
    setTujuanList(Array.isArray(tujuanData) ? tujuanData : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const kategoriById = useMemo(() => {
    const map = new Map()
    for (const k of kategoriList) map.set(String(k.id_kategori), k)
    return map
  }, [kategoriList])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => {
      const kategori = kategoriById.get(String(r.id_kategori))
      return [r.nomor_surat, r.tujuan, r.perihal, kategori?.nama_kategori]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    })
  }, [rows, search, kategoriById])

  function openAdd() {
    setForm(emptyForm)
    setFile(null)
    setUseNewTujuan(tujuanList.length === 0)
    setErrorMsg('')
    setModal('add')
  }

  function openEdit(row) {
    const matches = tujuanList.some((t) => t.nama_tujuan === row.tujuan)
    setForm({
      id_kategori: row.id_kategori ?? '',
      nomor_surat: row.nomor_surat || '',
      tgl_kirim: row.tgl_kirim || '',
      tujuan: row.tujuan || '',
      perihal: row.perihal || '',
    })
    setFile(null)
    setUseNewTujuan(!matches)
    setErrorMsg('')
    setModal({ edit: row })
  }

  const selectedKategori = kategoriList.find((k) => String(k.id_kategori) === String(form.id_kategori))

  async function ensureTujuanSaved(nama) {
    if (!nama) return
    await supabase.from('tujuan_surat_hsse').upsert({ nama_tujuan: nama }, { onConflict: 'nama_tujuan', ignoreDuplicates: true })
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
        const { data: nomorSurat, error: nomorError } = await supabase.rpc('next_nomor_surat_hsse', {
          p_kategori_id: Number(form.id_kategori),
          p_tanggal: form.tgl_kirim,
        })
        if (nomorError) throw nomorError
        if (!nomorSurat) throw new Error('Nomor surat HSSE gagal dibuat. Periksa kategori di Pengaturan.')

        const fileName = file ? await uploadSuratPdf(file) : null
        const { error } = await supabase.from('surat_hsse').insert({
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
        const { error } = await supabase.from('surat_hsse').update(payload).eq('id_surat', row.id_surat)
        if (error) throw error
        if (oldFileToRemove) await removeSuratFile(oldFileToRemove)
      }

      if (useNewTujuan) await ensureTujuanSaved(form.tujuan)
      setModal(null)
      load()
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(row) {
    if (!confirm(`Hapus surat HSSE "${row.nomor_surat}"?`)) return
    const { error } = await supabase.from('surat_hsse').delete().eq('id_surat', row.id_surat)
    if (error) {
      alert(error.message || 'Gagal menghapus')
      return
    }
    await removeSuratFile(row.file_surat)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h1>Surat HSSE</h1>
        <button type="button" className="btn btn-primary" onClick={openAdd}>+ Tambah Surat</button>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Cari nomor, tujuan, atau perihal…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && <div className="loading-state">Memuat Surat HSSE…</div>}

      {!loading && filtered.length === 0 && (
        <div className="empty-state">
          Belum ada surat HSSE. Klik “+ Tambah Surat” untuk membuat.
          <br />
          <small>Kategori dan format nomor diatur di <Link to="/pengaturan">Pengaturan</Link>.</small>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="table-wrap table-wrap-scroll">
          <table className="table-sticky-actions">
            <thead>
              <tr>
                <th>No. Surat</th>
                <th>Tanggal</th>
                <th>Kategori</th>
                <th>Tujuan</th>
                <th>Perihal</th>
                <th>File</th>
                <th className="th-actions">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const kategori = kategoriById.get(String(row.id_kategori))
                const c = kategori ? categoryColor(kategori.nama_kategori) : null
                return (
                  <tr key={row.id_surat} style={c ? { background: c.soft } : undefined}>
                    <td><NomorSuratLink nomor={row.nomor_surat} fileName={row.file_surat} /></td>
                    <td>{row.tgl_kirim || '—'}</td>
                    <td>
                      {kategori
                        ? <span className="badge-kategori" style={categoryStyle(kategori.nama_kategori)}>{kategori.nama_kategori}</span>
                        : '—'}
                    </td>
                    <td>{row.tujuan}</td>
                    <td>{row.perihal}</td>
                    <td>
                      {row.file_surat
                        ? <a className="file-link" href={suratFileUrl(row.file_surat)} target="_blank" rel="noreferrer">Lihat PDF</a>
                        : <span className="muted-text">—</span>}
                    </td>
                    <td className="row-actions td-actions" style={c ? { background: c.soft } : undefined}>
                      <button type="button" className="btn btn-sm" onClick={() => openEdit(row)}>Ubah</button>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(row)}>Hapus</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Tambah Surat HSSE' : 'Ubah Surat HSSE'} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit} className="form-grid">
            {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

            <label>Kategori Surat</label>
            <select required value={form.id_kategori} onChange={(e) => setForm({ ...form, id_kategori: e.target.value })}>
              <option value="">-- Pilih Kategori --</option>
              {kategoriList.map((k) => <option key={k.id_kategori} value={k.id_kategori}>{k.nama_kategori}</option>)}
            </select>
            {kategoriList.length === 0 && (
              <div className="hint-text">
                Belum ada kategori HSSE. Buat dulu di halaman <Link to="/pengaturan">Pengaturan</Link>.
              </div>
            )}

            <label>Tanggal Kirim</label>
            <input type="date" required value={form.tgl_kirim} onChange={(e) => setForm({ ...form, tgl_kirim: e.target.value })} />

            {modal === 'add' ? (
              selectedKategori && form.tgl_kirim && (
                <div className="hint-text">
                  Perkiraan nomor surat: <code>{previewNomor(selectedKategori, form.tgl_kirim)}</code>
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
            ) : (
              <>
                <input required value={form.tujuan} onChange={(e) => setForm({ ...form, tujuan: e.target.value })} placeholder="Ketik nama tujuan baru" />
                {tujuanList.length > 0 && (
                  <button type="button" className="btn btn-sm" onClick={() => { setUseNewTujuan(false); setForm({ ...form, tujuan: '' }) }}>
                    Pilih dari daftar
                  </button>
                )}
              </>
            )}

            <label>Perihal</label>
            <input required value={form.perihal} onChange={(e) => setForm({ ...form, perihal: e.target.value })} />
            <label>File Surat (PDF) — opsional{modal !== 'add' ? ', kosongkan bila tidak diganti' : ''}</label>
            <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}

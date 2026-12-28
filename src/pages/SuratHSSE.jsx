import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, suratFileUrl, uploadSuratPdf, removeSuratFile } from '../apiClient'
import Modal from '../components/Modal'
import NomorSuratLink from '../components/NomorSuratLink'
import { categoryColor, categoryStyle } from '../categoryColors'

const TINGKAT = ['I', 'II', 'III', 'IV']
const SORT_OPTIONS = [
  { value: 'terbaru', label: 'Terbaru' },
  { value: 'terlama', label: 'Terlama' },
  { value: 'tingkat', label: 'Tingkat I–IV' },
  { value: 'tingkat_desc', label: 'Tingkat IV–I' },
  { value: 'kategori', label: 'Kategori A–Z' },
  { value: 'nomor_asc', label: 'No. Surat A–Z' },
  { value: 'nomor_desc', label: 'No. Surat Z–A' },
  { value: 'tgl_desc', label: 'Tgl Kirim terbaru' },
  { value: 'tgl_asc', label: 'Tgl Kirim terlama' },
  { value: 'tujuan', label: 'Tujuan A–Z' },
]
const emptyForm = {
  id_kategori: '',
  nomor_surat: '',
  tgl_kirim: '',
  tujuan: '',
  perihal: '',
  tingkat: 'I',
  penyusun_ids: [],
  persetujuan_ids: [],
}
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

function formatTanggal(value) {
  if (!value) return '—'
  return String(value).slice(0, 10)
}

function asRows(result) {
  if (Array.isArray(result?.data)) return result.data
  if (Array.isArray(result)) return result
  return []
}

function PeoplePicker({ label, people, idKey, selected, onChange }) {
  const nameOf = (id) => people.find((p) => String(p[idKey]) === String(id))?.nama || id
  return (
    <>
      <label>{label}</label>
      <select
        value=""
        onChange={(e) => {
          const id = e.target.value
          if (!id || selected.some((x) => String(x) === String(id))) return
          onChange([...selected, id])
        }}
      >
        <option value="">+ Tambah {label.toLowerCase()}</option>
        {people.map((p) => (
          <option key={p[idKey]} value={p[idKey]}>{p.nama}</option>
        ))}
      </select>
      {people.length === 0 && (
        <div className="hint-text">Belum ada data. Tambahkan di halaman <Link to="/pengaturan">Pengaturan</Link>.</div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {selected.map((id) => (
          <button
            key={id}
            type="button"
            className="btn btn-sm"
            onClick={() => onChange(selected.filter((x) => String(x) !== String(id)))}
          >
            {nameOf(id)} ×
          </button>
        ))}
      </div>
    </>
  )
}

export default function SuratHSSE() {
  const [rows, setRows] = useState([])
  const [kategoriList, setKategoriList] = useState([])
  const [tujuanList, setTujuanList] = useState([])
  const [penyusunList, setPenyusunList] = useState([])
  const [persetujuanList, setPersetujuanList] = useState([])
  const [linkPenyusun, setLinkPenyusun] = useState([])
  const [linkPersetujuan, setLinkPersetujuan] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [file, setFile] = useState(null)
  const [useNewTujuan, setUseNewTujuan] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [search, setSearch] = useState('')
  const [kategoriFilter, setKategoriFilter] = useState('semua')
  const [tingkatFilter, setTingkatFilter] = useState('semua')
  const [sortBy, setSortBy] = useState('terbaru')

  async function load() {
    setLoading(true)
    const [surat, kategori, tujuan, penyusun, persetujuan, relasiPenyusun, relasiSetuju] = await Promise.all([
      supabase.from('surat_hsse').select('*').order('id_surat', { ascending: false }),
      supabase.from('kategori_surat_hsse').select('*').order('nama_kategori', { ascending: true }),
      supabase.from('tujuan_surat').select('*').order('nama_tujuan', { ascending: true }),
      supabase.from('penyusun').select('*').order('nama', { ascending: true }),
      supabase.from('persetujuan').select('*').order('nama', { ascending: true }),
      supabase.from('surat_hsse_penyusun').select('*'),
      supabase.from('surat_hsse_persetujuan').select('*'),
    ])
    if (surat?.error) setErrorMsg(surat.error.message || 'Gagal memuat data')
    setRows(asRows(surat))
    setKategoriList(asRows(kategori))
    setTujuanList(asRows(tujuan))
    setPenyusunList(asRows(penyusun))
    setPersetujuanList(asRows(persetujuan))
    setLinkPenyusun(asRows(relasiPenyusun))
    setLinkPersetujuan(asRows(relasiSetuju))
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const kategoriById = useMemo(() => {
    const map = new Map()
    for (const k of kategoriList) map.set(String(k.id_kategori), k)
    return map
  }, [kategoriList])

  const penyusunName = useMemo(() => {
    const map = new Map(penyusunList.map((p) => [String(p.id_penyusun), p.nama]))
    return map
  }, [penyusunList])

  const persetujuanName = useMemo(() => {
    const map = new Map(persetujuanList.map((p) => [String(p.id_persetujuan), p.nama]))
    return map
  }, [persetujuanList])

  function namesFor(links, suratId, idKey, dict) {
    return links
      .filter((link) => String(link.id_surat) === String(suratId))
      .map((link) => dict.get(String(link[idKey])))
      .filter(Boolean)
  }

  const filtered = useMemo(() => {
    let list = [...rows]
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter((r) => {
        const kategori = kategoriById.get(String(r.id_kategori))
        return [r.nomor_surat, r.tujuan, r.perihal, r.tingkat, kategori?.nama_kategori]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      })
    }
    if (kategoriFilter !== 'semua') {
      list = list.filter((r) => String(r.id_kategori) === String(kategoriFilter))
    }
    if (tingkatFilter !== 'semua') {
      list = list.filter((r) => String(r.tingkat) === String(tingkatFilter))
    }
    const tingkatRank = (value) => {
      const i = TINGKAT.indexOf(String(value || ''))
      return i === -1 ? 99 : i
    }
    list.sort((a, b) => {
      switch (sortBy) {
        case 'terlama':
          return (a.id_surat || 0) - (b.id_surat || 0)
        case 'tingkat':
          return tingkatRank(a.tingkat) - tingkatRank(b.tingkat) || String(a.nomor_surat || '').localeCompare(String(b.nomor_surat || ''), 'id')
        case 'tingkat_desc':
          return tingkatRank(b.tingkat) - tingkatRank(a.tingkat) || String(a.nomor_surat || '').localeCompare(String(b.nomor_surat || ''), 'id')
        case 'kategori':
          return String(kategoriById.get(String(a.id_kategori))?.nama_kategori || '').localeCompare(String(kategoriById.get(String(b.id_kategori))?.nama_kategori || ''), 'id')
        case 'nomor_asc':
          return String(a.nomor_surat || '').localeCompare(String(b.nomor_surat || ''), 'id')
        case 'nomor_desc':
          return String(b.nomor_surat || '').localeCompare(String(a.nomor_surat || ''), 'id')
        case 'tgl_desc':
          return String(b.tgl_kirim || '').localeCompare(String(a.tgl_kirim || ''))
        case 'tgl_asc':
          return String(a.tgl_kirim || '').localeCompare(String(b.tgl_kirim || ''))
        case 'tujuan':
          return String(a.tujuan || '').localeCompare(String(b.tujuan || ''), 'id')
        case 'terbaru':
        default:
          return (b.id_surat || 0) - (a.id_surat || 0)
      }
    })
    return list
  }, [rows, search, kategoriFilter, tingkatFilter, sortBy, kategoriById])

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
      tgl_kirim: formatTanggal(row.tgl_kirim) === '—' ? '' : formatTanggal(row.tgl_kirim),
      tujuan: row.tujuan || '',
      perihal: row.perihal || '',
      tingkat: row.tingkat || 'I',
      penyusun_ids: linkPenyusun.filter((l) => String(l.id_surat) === String(row.id_surat)).map((l) => String(l.id_penyusun)),
      persetujuan_ids: linkPersetujuan.filter((l) => String(l.id_surat) === String(row.id_surat)).map((l) => String(l.id_persetujuan)),
    })
    setFile(null)
    setUseNewTujuan(!matches)
    setErrorMsg('')
    setModal({ edit: row })
  }

  const selectedKategori = kategoriList.find((k) => String(k.id_kategori) === String(form.id_kategori))

  async function ensureTujuanSaved(nama) {
    if (!nama) return
    await supabase.from('tujuan_surat').upsert({ nama_tujuan: nama }, { onConflict: 'nama_tujuan', ignoreDuplicates: true })
  }

  async function savePeople(suratId) {
    const dropPenyusun = await supabase.from('surat_hsse_penyusun').delete().eq('id_surat', suratId)
    if (dropPenyusun?.error) throw dropPenyusun.error
    const dropSetuju = await supabase.from('surat_hsse_persetujuan').delete().eq('id_surat', suratId)
    if (dropSetuju?.error) throw dropSetuju.error
    for (const id of form.penyusun_ids) {
      const { error } = await supabase.from('surat_hsse_penyusun').insert({ id_surat: suratId, id_penyusun: Number(id) })
      if (error) throw error
    }
    for (const id of form.persetujuan_ids) {
      const { error } = await supabase.from('surat_hsse_persetujuan').insert({ id_surat: suratId, id_persetujuan: Number(id) })
      if (error) throw error
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setErrorMsg('')
    try {
      if (!form.tujuan) throw new Error('Tujuan surat wajib diisi.')
      if (!form.tgl_kirim) throw new Error('Tanggal kirim wajib diisi.')
      if (!form.tingkat) throw new Error('Tingkat wajib dipilih.')

      if (modal === 'add') {
        if (!form.id_kategori) throw new Error('Kategori surat wajib dipilih.')
        const { data: nomorSurat, error: nomorError } = await supabase.rpc('next_nomor_surat_hsse', {
          p_kategori_id: Number(form.id_kategori),
          p_tanggal: form.tgl_kirim,
        })
        if (nomorError) throw nomorError
        if (!nomorSurat) throw new Error('Nomor surat HSSE gagal dibuat. Periksa kategori di Pengaturan.')

        const fileName = file ? await uploadSuratPdf(file) : null
        const { data, error } = await supabase.from('surat_hsse').insert({
          id_kategori: Number(form.id_kategori),
          nomor_surat: nomorSurat,
          tgl_kirim: form.tgl_kirim,
          tujuan: form.tujuan,
          perihal: form.perihal,
          tingkat: form.tingkat,
          file_surat: fileName,
        })
        if (error) throw error
        await savePeople(data.id_surat)
      } else {
        const row = modal.edit
        const payload = {
          id_kategori: form.id_kategori ? Number(form.id_kategori) : null,
          nomor_surat: form.nomor_surat,
          tgl_kirim: form.tgl_kirim,
          tujuan: form.tujuan,
          perihal: form.perihal,
          tingkat: form.tingkat,
        }
        let oldFileToRemove = null
        if (file) {
          payload.file_surat = await uploadSuratPdf(file)
          oldFileToRemove = row.file_surat
        }
        const { error } = await supabase.from('surat_hsse').update(payload).eq('id_surat', row.id_surat)
        if (error) throw error
        await savePeople(row.id_surat)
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
    await supabase.from('surat_hsse_penyusun').delete().eq('id_surat', row.id_surat)
    await supabase.from('surat_hsse_persetujuan').delete().eq('id_surat', row.id_surat)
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
        <select className="year-select" value={tingkatFilter} onChange={(e) => setTingkatFilter(e.target.value)}>
          <option value="semua">Semua tingkat</option>
          {TINGKAT.map((t) => <option key={t} value={t}>Tingkat {t}</option>)}
        </select>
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

      <div className="filter-chips">
        <button
          type="button"
          className={`chip${tingkatFilter === 'semua' ? ' chip-active' : ''}`}
          onClick={() => setTingkatFilter('semua')}
        >
          Semua tingkat
        </button>
        {TINGKAT.map((t) => {
          const count = rows.filter((r) => String(r.tingkat) === t).length
          const active = tingkatFilter === t
          return (
            <button
              key={t}
              type="button"
              className={`chip${active ? ' chip-active' : ''}`}
              onClick={() => setTingkatFilter(t)}
            >
              Tingkat {t}
              <span className="chip-count">{count}</span>
            </button>
          )
        })}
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
            const c = categoryColor(k.nama_kategori)
            const active = String(kategoriFilter) === String(k.id_kategori)
            return (
              <button
                key={k.id_kategori}
                type="button"
                className={`chip${active ? ' chip-active' : ''}`}
                style={active
                  ? { background: c.bg, borderColor: c.border, color: c.text }
                  : { background: c.soft, borderColor: c.border, color: c.text }}
                onClick={() => setKategoriFilter(String(k.id_kategori))}
              >
                <span className="chip-dot" style={{ background: c.text }} />
                {k.nama_kategori}
                <span className="chip-count" style={{ background: c.bg, color: c.text }}>{count}</span>
              </button>
            )
          })}
        </div>
      )}

      <div className="table-wrap table-wrap-scroll">
        <table className="table-sticky-actions">
          <thead>
            <tr>
              <th>No. Surat</th>
              <th>Tingkat</th>
              <th>Tgl Kirim</th>
              <th>Kategori</th>
              <th>Tujuan</th>
              <th>Penyusun</th>
              <th>Persetujuan</th>
              <th>Perihal</th>
              <th>File</th>
              <th className="th-actions">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={10}><div className="loading-state">Memuat data surat HSSE…</div></td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={10}>
                  <div className="empty-state">
                    {rows.length === 0
                      ? 'Belum ada surat HSSE. Klik “+ Tambah Surat” untuk menambahkan.'
                      : 'Tidak ada data yang cocok dengan filter.'}
                  </div>
                </td>
              </tr>
            )}
            {filtered.map((row, idx) => {
                const kategori = kategoriById.get(String(row.id_kategori))
                const c = kategori ? categoryColor(kategori.nama_kategori) : null
                const penyusun = namesFor(linkPenyusun, row.id_surat, 'id_penyusun', penyusunName)
                const persetujuan = namesFor(linkPersetujuan, row.id_surat, 'id_persetujuan', persetujuanName)
                return (
                  <tr key={row.id_surat} className={idx % 2 === 0 ? 'row-even' : 'row-odd'} style={c ? { background: c.soft } : undefined}>
                    <td><NomorSuratLink nomor={row.nomor_surat} fileName={row.file_surat} /></td>
                    <td>{row.tingkat ? `Tingkat ${row.tingkat}` : '—'}</td>
                    <td>{formatTanggal(row.tgl_kirim)}</td>
                    <td>
                      {kategori
                        ? <span className="badge-kategori" style={categoryStyle(kategori.nama_kategori)}>{kategori.nama_kategori}</span>
                        : '—'}
                    </td>
                    <td>{row.tujuan}</td>
                    <td>{penyusun.join(', ') || '—'}</td>
                    <td>{persetujuan.join(', ') || '—'}</td>
                    <td className="td-perihal">{row.perihal}</td>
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

      {modal && (
        <Modal title={modal === 'add' ? 'Tambah Surat HSSE' : 'Ubah Surat HSSE'} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit} className="form-grid">
            {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

            <label>Tingkat</label>
            <select required value={form.tingkat} onChange={(e) => setForm({ ...form, tingkat: e.target.value })}>
              {TINGKAT.map((t) => <option key={t} value={t}>Tingkat {t}</option>)}
            </select>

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
            <div className="hint-text">Daftar tujuan sama dengan Surat Keluar.</div>

            <PeoplePicker
              label="Penyusun"
              people={penyusunList}
              idKey="id_penyusun"
              selected={form.penyusun_ids}
              onChange={(ids) => setForm({ ...form, penyusun_ids: ids })}
            />
            <PeoplePicker
              label="Persetujuan"
              people={persetujuanList}
              idKey="id_persetujuan"
              selected={form.persetujuan_ids}
              onChange={(ids) => setForm({ ...form, persetujuan_ids: ids })}
            />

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

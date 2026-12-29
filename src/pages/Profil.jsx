import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase, suratFileUrl, uploadProfilPhoto, removeSuratFile } from '../apiClient'

function getInitials(name) {
  const text = typeof name === 'string' ? name.trim() : ''
  if (!text) return '?'
  return text.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}

function rowsOf(result) {
  if (Array.isArray(result?.data)) return result.data
  if (Array.isArray(result)) return result
  return []
}

export default function Profil() {
  const auth = useAuth() || {}
  const updateUserLocal = auth.updateUserLocal || (() => {})
  const [pegawaiId, setPegawaiId] = useState(null)
  const [nama, setNama] = useState('')
  const [nik, setNik] = useState('')
  const [jabatanList, setJabatanList] = useState([])
  const [idJabatan, setIdJabatan] = useState('')
  const [namaJabatan, setNamaJabatan] = useState('')
  const [foto, setFoto] = useState(null)
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })
  const inputRef = useRef(null)

  useEffect(() => {
    let ignore = false
    async function load() {
      setLoading(true)
      const [pegawaiRes, jabatanRes] = await Promise.all([
        supabase.from('pegawai').select('*').order('id_pegawai', { ascending: true }),
        supabase.from('jabatan').select('*').order('level', { ascending: true }),
      ])
      if (ignore) return
      if (pegawaiRes?.error) {
        setMsg({ type: 'error', text: pegawaiRes.error.message || 'Gagal memuat pegawai' })
        setLoading(false)
        return
      }
      const pegawaiRows = rowsOf(pegawaiRes)
      const jabatanRows = rowsOf(jabatanRes)
      const row =
        pegawaiRows.find((item) => Number(item.id_pegawai) === Number(auth.user?.id_pegawai)) ||
        pegawaiRows.find((item) => /sekretariat/i.test(item.nama_pegawai || '')) ||
        pegawaiRows[0]
      if (!row?.id_pegawai) {
        setMsg({ type: 'error', text: 'Tidak ada data pegawai di database.' })
        setLoading(false)
        return
      }
      const jabatan = jabatanRows.find((item) => Number(item.id_jabatan) === Number(row.id_jabatan))
      setPegawaiId(row.id_pegawai)
      setNama(row.nama_pegawai || '')
      setNik(row.nik == null ? '' : String(row.nik))
      setIdJabatan(row.id_jabatan ? String(row.id_jabatan) : '')
      setNamaJabatan(jabatan?.nama_jabatan || '')
      setFoto(row.foto_profil || null)
      setJabatanList(jabatanRows)
      setLoading(false)
    }
    load()
    return () => { ignore = true }
  }, [])

  const currentPhotoUrl = preview || (foto ? suratFileUrl(foto) : null)

  function onPickFile(e) {
    const picked = e.target.files?.[0]
    if (!picked) return
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(picked.type)) {
      setMsg({ type: 'error', text: 'Foto harus JPG, PNG, WEBP, atau GIF.' })
      return
    }
    if (picked.size > 3 * 1024 * 1024) {
      setMsg({ type: 'error', text: 'Ukuran foto maksimal 3 MB.' })
      return
    }
    if (preview) URL.revokeObjectURL(preview)
    setFile(picked)
    setPreview(URL.createObjectURL(picked))
    setMsg({ type: '', text: '' })
  }

  function clearPhoto() {
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    setFile(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!pegawaiId) {
      setMsg({ type: 'error', text: 'Data pegawai belum terbaca dari database. Muat ulang halaman.' })
      return
    }
    setSaving(true)
    setMsg({ type: '', text: '' })
    try {
      const trimmed = nama.trim()
      const jabatanNama = namaJabatan.trim()
      const nikNumber = Number(String(nik).trim())
      const jabatanId = Number(idJabatan)
      if (!trimmed) throw new Error('Nama tidak boleh kosong.')
      if (!Number.isInteger(nikNumber) || nikNumber <= 0) throw new Error('NIK harus berupa angka.')
      if (!jabatanId) throw new Error('Jabatan wajib dipilih.')
      if (!jabatanNama) throw new Error('Nama jabatan tidak boleh kosong.')

      const { error: jabatanError } = await supabase
        .from('jabatan')
        .update({ nama_jabatan: jabatanNama })
        .eq('id_jabatan', jabatanId)
      if (jabatanError) throw jabatanError

      const payload = { nama_pegawai: trimmed, nik: nikNumber, id_jabatan: jabatanId }
      let photoWarning = ''
      if (file) payload.foto_profil = await uploadProfilPhoto(file)

      let { error } = await supabase.from('pegawai').update(payload).eq('id_pegawai', pegawaiId)
      if (error && /foto_profil|column/i.test(error.message || '')) {
        delete payload.foto_profil
        const retry = await supabase.from('pegawai').update(payload).eq('id_pegawai', pegawaiId)
        error = retry.error
        photoWarning = ' Nama, NIK, dan jabatan tersimpan. Foto belum tersimpan karena kolom foto_profil belum ada.'
      }
      if (error) throw error

      if (file && foto && payload.foto_profil) {
        try { await removeSuratFile(foto) } catch { /* abaikan file lama */ }
      }
      if (payload.foto_profil) setFoto(payload.foto_profil)
      updateUserLocal({
        id_pegawai: pegawaiId,
        nama_pegawai: trimmed,
        nik: nikNumber,
        id_jabatan: jabatanId,
        nama_jabatan: jabatanNama,
        ...(payload.foto_profil ? { foto_profil: payload.foto_profil } : {}),
      })
      clearPhoto()
      setMsg({ type: photoWarning ? 'error' : 'success', text: photoWarning || 'Profil berhasil disimpan.' })
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Gagal menyimpan profil.' })
    } finally {
      setSaving(false)
    }
  }

  async function handleRemovePhoto() {
    if (!pegawaiId || !foto) return
    if (!confirm('Hapus foto profil?')) return
    setSaving(true)
    try {
      const { error } = await supabase.from('pegawai').update({ foto_profil: null }).eq('id_pegawai', pegawaiId)
      if (error) throw error
      await removeSuratFile(foto)
      setFoto(null)
      updateUserLocal({ foto_profil: null })
      clearPhoto()
      setMsg({ type: 'success', text: 'Foto profil dihapus.' })
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Gagal menghapus foto.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Profil</h1>
          <p className="page-subtitle">Ubah foto, nama, jabatan, dan NIK</p>
        </div>
      </div>

      <div className="profile-card">
        {loading && <div className="loading-state">Memuat profil…</div>}
        {!loading && (
          <form onSubmit={handleSubmit} className="form-grid" style={{ maxWidth: 480 }}>
            {msg.text && (
              <div className={msg.type === 'success' ? 'alert alert-success' : 'alert alert-error'}>{msg.text}</div>
            )}

            <div className="profile-photo-block">
              <div className="profile-photo-preview">
                {currentPhotoUrl ? <img src={currentPhotoUrl} alt="Foto profil" /> : <span className="profile-photo-initials">{getInitials(nama)}</span>}
              </div>
              <div className="profile-photo-actions">
                <button type="button" className="btn btn-sm" onClick={() => inputRef.current?.click()}>Pilih foto</button>
                {(file || foto) && (
                  <button type="button" className="btn btn-sm btn-danger" onClick={file ? clearPhoto : handleRemovePhoto} disabled={saving}>
                    {file ? 'Batal pilih' : 'Hapus foto'}
                  </button>
                )}
                <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={onPickFile} />
                <p className="muted-text" style={{ margin: '0.35rem 0 0' }}>JPG, PNG, WEBP, atau GIF · maks. 3 MB</p>
              </div>
            </div>

            <label>Nama</label>
            <input required value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama lengkap" />

            <label>Jabatan</label>
            <select
              required
              value={idJabatan}
              onChange={(e) => {
                const nextId = e.target.value
                setIdJabatan(nextId)
                const selected = jabatanList.find((row) => String(row.id_jabatan) === nextId)
                setNamaJabatan(selected?.nama_jabatan || '')
              }}
            >
              <option value="">-- Pilih jabatan --</option>
              {jabatanList.map((row) => (
                <option key={row.id_jabatan} value={row.id_jabatan}>{row.nama_jabatan}</option>
              ))}
            </select>

            <label>Nama jabatan</label>
            <input required value={namaJabatan} onChange={(e) => setNamaJabatan(e.target.value)} placeholder="Nama jabatan yang tampil" />
            <p className="hint-text">Mengubah nama jabatan berlaku untuk semua pegawai dengan jabatan yang sama.</p>

            <label>NIK</label>
            <input required inputMode="numeric" value={nik} onChange={(e) => setNik(e.target.value.replace(/[^\d]/g, ''))} placeholder="Nomor induk" />

            <button className="btn btn-primary" type="submit" disabled={saving || !pegawaiId}>
              {saving ? 'Menyimpan…' : 'Simpan perubahan'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

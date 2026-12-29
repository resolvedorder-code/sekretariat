import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase, suratFileUrl, uploadProfilPhoto, removeSuratFile } from '../apiClient'

function getInitials(name) {
  const text = typeof name === 'string' ? name.trim() : ''
  if (!text) return '?'
  return text
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

export default function Profil() {
  const auth = useAuth() || {}
  const user = auth.user || null
  const updateUserLocal = auth.updateUserLocal || (() => {})
  const [nama, setNama] = useState(typeof user?.nama_pegawai === 'string' ? user.nama_pegawai : '')
  const [nik, setNik] = useState(user?.nik == null ? '' : String(user.nik))
  const [jabatanList, setJabatanList] = useState([])
  const [idJabatan, setIdJabatan] = useState(user?.id_jabatan ? String(user.id_jabatan) : '')
  const [namaJabatan, setNamaJabatan] = useState(typeof user?.nama_jabatan === 'string' ? user.nama_jabatan : '')
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })
  const inputRef = useRef(null)

  useEffect(() => {
    let ignore = false
    async function loadJabatan() {
      const { data } = await supabase.from('jabatan').select('*').order('level', { ascending: true })
      if (ignore) return
      const rows = Array.isArray(data) ? data : []
      setJabatanList(rows)
      if (!idJabatan && rows[0]) setIdJabatan(String(rows[0].id_jabatan))
    }
    loadJabatan()
    return () => { ignore = true }
  }, [])

  useEffect(() => {
    const selected = jabatanList.find((row) => String(row.id_jabatan) === String(idJabatan))
    if (selected && !namaJabatan) setNamaJabatan(selected.nama_jabatan || '')
  }, [jabatanList, idJabatan])

  const currentPhotoUrl = preview || (user?.foto_profil ? suratFileUrl(user.foto_profil) : null)

  function onPickFile(e) {
    const f = e.target.files?.[0]
    if (!f) return
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(f.type)) {
      setMsg({ type: 'error', text: 'Foto harus JPG, PNG, WEBP, atau GIF.' })
      return
    }
    if (f.size > 3 * 1024 * 1024) {
      setMsg({ type: 'error', text: 'Ukuran foto maksimal 3 MB.' })
      return
    }
    if (preview) URL.revokeObjectURL(preview)
    setFile(f)
    setPreview(URL.createObjectURL(f))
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
    if (!user?.id_pegawai) {
      setMsg({ type: 'error', text: 'Data pegawai belum termuat. Muat ulang halaman, lalu coba lagi.' })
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

      const payload = {
        nama_pegawai: trimmed,
        nik: nikNumber,
        id_jabatan: jabatanId,
      }
      let oldFoto = null
      let photoWarning = ''

      if (file) {
        payload.foto_profil = await uploadProfilPhoto(file)
        oldFoto = user.foto_profil || null
      }

      let { error } = await supabase.from('pegawai').update(payload).eq('id_pegawai', user.id_pegawai)
      if (error && /foto_profil|column/i.test(error.message || '')) {
        delete payload.foto_profil
        const retry = await supabase.from('pegawai').update(payload).eq('id_pegawai', user.id_pegawai)
        error = retry.error
        photoWarning = ' Nama, NIK, dan jabatan tersimpan, tetapi kolom foto belum ada di database.'
      }
      if (error) throw error

      if (oldFoto && payload.foto_profil) {
        try { await removeSuratFile(oldFoto) } catch { /* abaikan */ }
      }

      updateUserLocal({
        nama_pegawai: trimmed,
        nik: nikNumber,
        id_jabatan: jabatanId,
        nama_jabatan: jabatanNama,
        ...(payload.foto_profil ? { foto_profil: payload.foto_profil } : {}),
      })
      clearPhoto()
      setMsg({
        type: photoWarning ? 'error' : 'success',
        text: photoWarning || 'Profil berhasil disimpan.',
      })
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Gagal menyimpan profil.' })
    } finally {
      setSaving(false)
    }
  }

  async function handleRemovePhoto() {
    if (!user?.id_pegawai || !user?.foto_profil) return
    if (!confirm('Hapus foto profil?')) return
    setSaving(true)
    setMsg({ type: '', text: '' })
    try {
      const old = user.foto_profil
      const { error } = await supabase.from('pegawai').update({ foto_profil: null }).eq('id_pegawai', user.id_pegawai)
      if (error) throw error
      await removeSuratFile(old)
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
        <form onSubmit={handleSubmit} className="form-grid" style={{ maxWidth: 480 }}>
          {msg.text && (
            <div className={msg.type === 'success' ? 'alert alert-success' : 'alert alert-error'}>
              {msg.text}
            </div>
          )}

          <div className="profile-photo-block">
            <div className="profile-photo-preview">
              {currentPhotoUrl ? (
                <img src={currentPhotoUrl} alt="Foto profil" />
              ) : (
                <span className="profile-photo-initials">{getInitials(nama || user?.nama_pegawai)}</span>
              )}
            </div>
            <div className="profile-photo-actions">
              <button type="button" className="btn btn-sm" onClick={() => inputRef.current?.click()}>
                Pilih foto
              </button>
              {(file || user?.foto_profil) && (
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={file ? clearPhoto : handleRemovePhoto}
                  disabled={saving}
                >
                  {file ? 'Batal pilih' : 'Hapus foto'}
                </button>
              )}
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                hidden
                onChange={onPickFile}
              />
              <p className="muted-text" style={{ margin: '0.35rem 0 0' }}>
                JPG, PNG, WEBP, atau GIF · maks. 3 MB
              </p>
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
          <input
            required
            value={namaJabatan}
            onChange={(e) => setNamaJabatan(e.target.value)}
            placeholder="Nama jabatan yang tampil"
          />
          <p className="hint-text">Mengubah nama jabatan berlaku untuk semua pegawai dengan jabatan yang sama.</p>

          <label>NIK</label>
          <input
            required
            inputMode="numeric"
            value={nik}
            onChange={(e) => setNik(e.target.value.replace(/[^\d]/g, ''))}
            placeholder="Nomor induk"
          />

          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Menyimpan…' : 'Simpan perubahan'}
          </button>
        </form>
      </div>
    </div>
  )
}

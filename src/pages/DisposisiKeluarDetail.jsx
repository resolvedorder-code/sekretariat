import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../apiClient'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'

export default function DisposisiKeluarDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [surat, setSurat] = useState(null)
  const [items, setItems] = useState([])
  const [jabatanList, setJabatanList] = useState([])
  const [pegawaiList, setPegawaiList] = useState([])
  const [tujuanUnit, setTujuanUnit] = useState('')
  const [tujuanPegawai, setTujuanPegawai] = useState('')
  const [keterangan, setKeterangan] = useState('')
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function load() {
    const [{ data: suratData }, { data: dispoData }, { data: jabatanData }, { data: pegawaiData }] = await Promise.all([
      supabase.from('surat_masuk').select('*').eq('id_surat', id).maybeSingle(),
      supabase
        .from('disposisi')
        .select('id_disposisi, tgl_disposisi, keterangan, penerima:id_pegawai_penerima(nama_pegawai, jabatan:id_jabatan(nama_jabatan))')
        .eq('id_surat', id)
        .eq('id_pegawai_pengirim', user.id_pegawai)
        .order('tgl_disposisi', { ascending: false }),
      supabase.from('jabatan').select('*'),
      supabase.from('pegawai').select('id_pegawai, nama_pegawai, id_jabatan'),
    ])
    setSurat(suratData)
    setItems(dispoData ?? [])
    setJabatanList(jabatanData ?? [])
    setPegawaiList(pegawaiData ?? [])
  }

  useEffect(() => { load() }, [id, user])

  const filteredPegawai = pegawaiList.filter(
    (p) => String(p.id_jabatan) === String(tujuanUnit) && p.id_pegawai !== user.id_pegawai
  )
  const canManage = surat?.status === 'proses'

  async function handleAdd(e) {
    e.preventDefault()
    setSaving(true)
    setErrorMsg('')
    try {
      if (!tujuanUnit || !tujuanPegawai || !keterangan) throw new Error('Semua field wajib diisi.')
      const { error } = await supabase.from('disposisi').insert({
        id_surat: Number(id),
        id_pegawai_pengirim: user.id_pegawai,
        id_pegawai_penerima: Number(tujuanPegawai),
        keterangan,
      })
      if (error) throw error
      setTujuanUnit('')
      setTujuanPegawai('')
      setKeterangan('')
      load()
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(idDisposisi) {
    if (!confirm('Hapus disposisi ini?')) return
    await supabase.from('disposisi').delete().eq('id_disposisi', idDisposisi)
    load()
  }

  if (!surat) return <p>Memuat…</p>

  return (
    <div>
      <div className="page-header">
        <h1>Detail Disposisi</h1>
        <Link className="btn" to="/disposisi-masuk">&larr; Kembali</Link>
      </div>

      <div className="detail-card">
        <div><strong>No. Surat:</strong> {surat.nomor_surat}</div>
        <div><strong>Perihal:</strong> {surat.perihal}</div>
        <div><strong>Status:</strong> <StatusBadge status={surat.status} /></div>
      </div>

      <h2>Disposisi yang Anda Kirim</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Tanggal</th><th>Kepada</th><th>Jabatan</th><th>Keterangan</th><th></th></tr></thead>
          <tbody>
            {items.length === 0 && <tr><td colSpan={5}>Belum ada.</td></tr>}
            {items.map((d) => (
              <tr key={d.id_disposisi}>
                <td>{new Date(d.tgl_disposisi).toLocaleString('id-ID')}</td>
                <td>{d.penerima?.nama_pegawai}</td>
                <td>{d.penerima?.jabatan?.nama_jabatan}</td>
                <td>{d.keterangan}</td>
                <td><button className="btn btn-sm btn-danger" onClick={() => handleDelete(d.id_disposisi)}>Hapus</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canManage && (
        <>
          <h2>Teruskan Disposisi</h2>
          <form onSubmit={handleAdd} className="form-grid">
            {errorMsg && <div className="alert alert-error">{errorMsg}</div>}
            <label>Unit / Jabatan Tujuan</label>
            <select value={tujuanUnit} onChange={(e) => { setTujuanUnit(e.target.value); setTujuanPegawai('') }} required>
              <option value="">-- Pilih Jabatan --</option>
              {jabatanList.map((j) => <option key={j.id_jabatan} value={j.id_jabatan}>{j.nama_jabatan}</option>)}
            </select>
            <label>Pegawai Tujuan</label>
            <select value={tujuanPegawai} onChange={(e) => setTujuanPegawai(e.target.value)} required disabled={!tujuanUnit}>
              <option value="">-- Pilih Pegawai --</option>
              {filteredPegawai.map((p) => <option key={p.id_pegawai} value={p.id_pegawai}>{p.nama_pegawai}</option>)}
            </select>
            <label>Keterangan</label>
            <textarea value={keterangan} onChange={(e) => setKeterangan(e.target.value)} required />
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Menyimpan…' : 'Kirim'}</button>
          </form>
        </>
      )}
    </div>
  )
}

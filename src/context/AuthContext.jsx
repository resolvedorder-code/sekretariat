import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../apiClient'

const AuthContext = createContext(null)

/**
 * Aplikasi selalu berjalan sebagai Sekretariat (akses penuh).
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [error, setError] = useState(null)

  const loadUser = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setError('Backend API belum dikonfigurasi.')
      return null
    }

    try {
      let jabatanRow = null
      const { data: jabatanList, error: jabatanError } = await supabase
        .from('jabatan')
        .select('id_jabatan, nama_jabatan, level')
        .order('level', { ascending: true })

      if (jabatanError) throw jabatanError

      if (jabatanList?.length) {
        jabatanRow =
          jabatanList.find((j) => /sekretariat|sekretaris/i.test(j.nama_jabatan || '')) ||
          jabatanList.find((j) => j.level === 1) ||
          jabatanList[0]
      }

      let pegawaiRow = null

      if (jabatanRow) {
        const { data, error: pegawaiError } = await supabase
          .from('pegawai')
          .select('id_pegawai, nik, nama_pegawai, id_jabatan, foto_profil')
          .eq('id_jabatan', jabatanRow.id_jabatan)
          .limit(1)
          .maybeSingle()
        if (pegawaiError) {
          // Kolom foto_profil mungkin belum ada — coba tanpa kolom itu
          if (/foto_profil/i.test(pegawaiError.message || '')) {
            const { data: d2, error: e2 } = await supabase
              .from('pegawai')
              .select('id_pegawai, nik, nama_pegawai, id_jabatan')
              .eq('id_jabatan', jabatanRow.id_jabatan)
              .limit(1)
              .maybeSingle()
            if (e2) throw e2
            pegawaiRow = d2
          } else {
            throw pegawaiError
          }
        } else {
          pegawaiRow = data
        }
      }

      if (!pegawaiRow) {
        const { data, error: pegawaiError } = await supabase
          .from('pegawai')
          .select('id_pegawai, nik, nama_pegawai, id_jabatan, foto_profil')
          .order('id_pegawai', { ascending: true })
          .limit(1)
          .maybeSingle()
        if (pegawaiError) {
          if (/foto_profil/i.test(pegawaiError.message || '')) {
            const { data: d2, error: e2 } = await supabase
              .from('pegawai')
              .select('id_pegawai, nik, nama_pegawai, id_jabatan')
              .order('id_pegawai', { ascending: true })
              .limit(1)
              .maybeSingle()
            if (e2) throw e2
            pegawaiRow = d2
          } else {
            throw pegawaiError
          }
        } else {
          pegawaiRow = data
        }
      }

      if (!pegawaiRow) {
        throw new Error(
          'Belum ada data pegawai di database. Jalankan supabase/schema.sql di SQL Editor Supabase, lalu refresh halaman ini.'
        )
      }

      const next = {
        ...pegawaiRow,
        nama_jabatan: jabatanRow?.nama_jabatan || 'Sekretariat',
        level: jabatanRow?.level ?? 1,
      }
      setUser(next)
      setError(null)
      return next
    } catch (err) {
      console.error('[Auth]', err)
      const msg = err?.message || String(err)
      if (/Failed to fetch|NetworkError|fetch/i.test(msg)) {
        setError(
          'Tidak bisa terhubung ke server. Pastikan backend berjalan dan DATABASE_URL benar.'
        )
      } else if (/JWT|Invalid API key|apikey/i.test(msg)) {
        setError('Autentikasi gagal. Periksa konfigurasi server.')
      } else {
        setError(msg)
      }
      return null
    }
  }, [])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  /** Perbarui state user setelah ubah profil (nama / foto) */
  function updateUserLocal(patch) {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        error,
        isSekretaris: true,
        refreshUser: loadUser,
        updateUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

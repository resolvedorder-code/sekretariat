import { createClient } from '@supabase/supabase-js'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

/** true jika URL & key sudah diisi dan URL valid */
export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  /^https?:\/\//i.test(supabaseUrl)

if (!isSupabaseConfigured) {
  console.warn(
    '[Pengelolaan Surat] Supabase belum dikonfigurasi.\n' +
      'Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di Environment Variables deploy (Netlify/Vercel),\n' +
      'atau di file .env untuk lokal. Lihat .env.example.'
  )
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export function suratFileUrl(fileName) {
  if (!fileName || !supabase) return null
  return supabase.storage.from('surat-files').getPublicUrl(fileName).data.publicUrl
}

export async function uploadSuratPdf(file) {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  if (file.type !== 'application/pdf') {
    throw new Error('File surat harus berformat PDF.')
  }
  const fileName = `${crypto.randomUUID()}.pdf`
  const { error } = await supabase.storage.from('surat-files').upload(fileName, file)
  if (error) throw error
  return fileName
}

export async function removeSuratFile(fileName) {
  if (!fileName || !supabase) return
  await supabase.storage.from('surat-files').remove([fileName])
}

/** Upload foto profil (jpg/png/webp), max ~2MB disarankan */
export async function uploadProfilPhoto(file) {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowed.includes(file.type)) {
    throw new Error('Foto harus berformat JPG, PNG, WEBP, atau GIF.')
  }
  if (file.size > 3 * 1024 * 1024) {
    throw new Error('Ukuran foto maksimal 3 MB.')
  }
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : file.type === 'image/gif' ? 'gif' : 'jpg'
  const fileName = `profil/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('surat-files').upload(fileName, file, {
    contentType: file.type,
    upsert: false,
  })
  if (error) throw error
  return fileName
}

// Pengganti supabaseClient.js — menggunakan backend API sendiri

const API_BASE = import.meta.env.VITE_API_URL || ''

export const isSupabaseConfigured = true
export const isConfigured = true

async function request(url, options = {}) {
  const res = await fetch(API_BASE + url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Request gagal')
  }
  return res.json()
}

// Helper mirip supabase.from()
export function from(table) {
  const state = { table, filters: {}, order: null, ascending: true, limit: null, select: '*' }

  const builder = {
    select(columns = '*', options) {
      state.select = columns
      state.isCount = options?.count === 'exact' && options?.head
      return builder
    },
    eq(col, val) {
      state.filters.eq_col = col
      state.filters.eq_val = val
      return builder
    },
    order(col, opts = {}) {
      state.order = col
      state.ascending = opts.ascending !== false
      return builder
    },
    limit(n) {
      state.limit = n
      return builder
    },
    maybeSingle() {
      state.limit = 1
      return builder.execute()
        .then((rows) => ({ data: Array.isArray(rows) ? (rows[0] || null) : null, error: null }))
        .catch((err) => ({ data: null, error: err }))
    },
    single() {
      state.limit = 1
      return builder.execute()
        .then((rows) => {
          const list = Array.isArray(rows) ? rows : []
          if (!list.length) return { data: null, error: new Error('Tidak ditemukan') }
          return { data: list[0], error: null }
        })
        .catch((err) => ({ data: null, error: err }))
    },
    async execute() {
      if (state.isCount) {
        const params = new URLSearchParams()
        if (state.filters.eq_col) {
          params.set('eq_col', state.filters.eq_col)
          params.set('eq_val', state.filters.eq_val)
        }
        const qs = params.toString()
        const r = await request(`/api/${table}/count${qs ? '?' + qs : ''}`)
        return { count: r.count }
      }
      const params = new URLSearchParams()
      if (state.select && state.select !== '*') params.set('select', state.select)
      if (state.filters.eq_col) {
        params.set('eq_col', state.filters.eq_col)
        params.set('eq_val', state.filters.eq_val)
      }
      if (state.order) {
        params.set('order', state.order)
        params.set('ascending', String(state.ascending))
      }
      if (state.limit) params.set('limit', state.limit)
      const qs = params.toString()
      return request(`/api/${table}${qs ? '?' + qs : ''}`)
    },
    // thenable so you can await supabase.from().select()...
    then(resolve, reject) {
      return builder.execute().then(result => {
        if (state.isCount) {
          resolve({ data: null, count: result.count, error: null })
        } else {
          resolve({ data: result, error: null })
        }
      }).catch(err => {
        if (reject) reject(err)
        else resolve({ data: null, error: err })
      })
    },
    insert(data) {
      return request(`/api/${table}`, { method: 'POST', body: JSON.stringify(data) })
        .then(row => ({ data: row, error: null }))
        .catch(err => ({ data: null, error: err }))
    },
    update(data) {
      // harus dipanggil setelah .eq()
      return {
        eq(col, val) {
          return request(`/api/${table}`, {
            method: 'PATCH',
            body: JSON.stringify({ ...data, id_col: col, id_val: val })
          }).then(row => ({ data: row, error: null }))
            .catch(err => ({ data: null, error: err }))
        }
      }
    },
    delete() {
      return {
        eq(col, val) {
          return request(`/api/${table}`, {
            method: 'DELETE',
            body: JSON.stringify({ id_col: col, id_val: val })
          }).then(() => ({ error: null }))
            .catch(err => ({ error: err }))
        }
      }
    },
    upsert(data, options = {}) {
      // sederhana: coba insert, jika unique violation abaikan
      return request(`/api/${table}`, { method: 'POST', body: JSON.stringify(data) })
        .then(row => ({ data: row, error: null }))
        .catch(err => {
          if (options.ignoreDuplicates && /unique|duplicate/i.test(err.message)) {
            return { data: null, error: null }
          }
          return { data: null, error: err }
        })
    },
  }

  return builder
}

export const supabase = {
  from,
  rpc,
}

// RPC
export async function rpc(name, params) {
  if (name === 'next_nomor_surat_keluar' || name === 'next_nomor_surat_hsse') {
    const res = await request('/api/rpc/' + name, {
      method: 'POST',
      body: JSON.stringify(params),
    })
    return { data: res.data, error: null }
  }
  throw new Error('RPC tidak dikenal: ' + name)
}

// File helpers
export function suratFileUrl(fileName) {
  if (!fileName) return null
  return `${API_BASE}/files/${fileName}`
}

export async function uploadSuratPdf(file) {
  if (file.type !== 'application/pdf') {
    throw new Error('File surat harus berformat PDF.')
  }
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(API_BASE + '/api/upload', { method: 'POST', body: form })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Upload gagal')
  if (!data.fileName) throw new Error('Server tidak mengembalikan nama file')
  return data.fileName
}

export async function removeSuratFile(fileName) {
  if (!fileName) return
  await fetch(API_BASE + '/api/files/' + encodeURIComponent(fileName), { method: 'DELETE' })
}

export async function uploadProfilPhoto(file) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowed.includes(file.type)) {
    throw new Error('Foto harus berupa gambar (jpg/png/webp/gif).')
  }
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(API_BASE + '/api/upload', { method: 'POST', body: form })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Upload foto gagal')
  if (!data.fileName) throw new Error('Server tidak mengembalikan nama file')
  return data.fileName
}

export function profilPhotoUrl(fileName) {
  return suratFileUrl(fileName)
}

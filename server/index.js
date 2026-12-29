import express from 'express'
import pg from 'pg'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import cors from 'cors'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads')
try {
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })
} catch (err) {
  console.error('Folder upload tidak bisa dibuat:', err.message)
}

const { Pool } = pg
const envUrl = process.env.DATABASE_URL || ''
const fallbackUrl = 'postgres://postgres:zUQU71qar8GrsqxV9X8nt1WOH80PN8mTY2vZ32NkkjGA12wGRVXpHCY3gyB5O0dV@mq4d8zxmazyfkhb1kc7wzdjd:5432/postgres'
const connectionString = envUrl && !/localhost|127\.0\.0\.1/.test(envUrl) ? envUrl : fallbackUrl
const pool = new Pool({
  connectionString,
  connectionTimeoutMillis: 8000,
})
pool.on('error', (err) => {
  console.error('Postgres pool error:', err.message)
})

process.on('unhandledRejection', (err) => {
  console.error('unhandledRejection:', err && err.message ? err.message : err)
})
process.on('uncaughtException', (err) => {
  console.error('uncaughtException:', err && err.message ? err.message : err)
})

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' }))

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const allowed = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'application/pdf': '.pdf' }
    const ext = allowed[file.mimetype] || '.bin'
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`)
  }
})
const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
})

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.post('/api/upload', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'File maksimal 3 MB.' : (err.message || 'Upload gagal')
      return res.status(400).json({ error: message })
    }
    if (!req.file) return res.status(400).json({ error: 'tidak ada file' })
    res.json({ fileName: req.file.filename })
  })
})

app.delete('/api/files/:name', (req, res) => {
  const name = path.basename(req.params.name || '')
  if (!name || name !== req.params.name) return res.status(400).json({ error: 'nama file tidak valid' })
  const filePath = path.join(UPLOAD_DIR, name)
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
  res.json({ ok: true })
})

// Serve uploaded files
app.use('/files', express.static(UPLOAD_DIR))

// Serve frontend build (production)
const DIST = path.join(__dirname, '..', 'dist')
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST))
}

// ---------------------------------------------------------
// Generic table helpers
// ---------------------------------------------------------
const ALLOWED_TABLES = ['jabatan', 'pegawai', 'surat_masuk', 'surat_keluar', 'disposisi', 'kategori_surat_keluar', 'tujuan_surat', 'surat_hsse', 'kategori_surat_hsse', 'tujuan_surat_hsse', 'penyusun', 'persetujuan', 'surat_hsse_penyusun', 'surat_hsse_persetujuan']

function assertTable(table) {
  if (!ALLOWED_TABLES.includes(table)) {
    throw new Error('Tabel tidak diizinkan')
  }
}

// GET /api/:table
app.get('/api/:table', async (req, res) => {
  try {
    const table = req.params.table
    assertTable(table)
    const { order, ascending, eq_col, eq_val, limit, select } = req.query

    let cols = select && select !== '*' ? select : '*'
    // Safety: only allow simple column names
    if (cols !== '*') {
      cols = cols.split(',').map(c => c.trim()).filter(c => /^[a-z0-9_]+$/i.test(c)).join(', ')
      if (!cols) cols = '*'
    }

    let sql = `SELECT ${cols} FROM ${table}`
    const params = []
    let i = 1

    if (eq_col && eq_val !== undefined) {
      if (!/^[a-z0-9_]+$/i.test(eq_col)) throw new Error('kolom tidak valid')
      sql += ` WHERE ${eq_col} = $${i++}`
      params.push(eq_val)
    }

    if (order && /^[a-z0-9_]+$/i.test(order)) {
      sql += ` ORDER BY ${order} ${ascending === 'false' ? 'DESC' : 'ASC'}`
    }

    if (limit) {
      sql += ` LIMIT $${i++}`
      params.push(parseInt(limit, 10))
    }

    const { rows } = await pool.query(sql, params)
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(400).json({ error: err.message })
  }
})

// GET /api/:table/count
app.get('/api/:table/count', async (req, res) => {
  try {
    const table = req.params.table
    assertTable(table)
    const { eq_col, eq_val } = req.query
    let sql = `SELECT count(*)::int AS count FROM ${table}`
    const params = []
    if (eq_col && eq_val !== undefined) {
      if (!/^[a-z0-9_]+$/i.test(eq_col)) throw new Error('kolom tidak valid')
      sql += ` WHERE ${eq_col} = $1`
      params.push(eq_val)
    }
    const { rows } = await pool.query(sql, params)
    res.json({ count: rows[0].count })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// POST /api/:table  (insert)
app.post('/api/:table', async (req, res) => {
  try {
    const table = req.params.table
    assertTable(table)
    const data = req.body || {}
    const keys = Object.keys(data).filter(k => /^[a-z0-9_]+$/i.test(k))
    if (!keys.length) return res.status(400).json({ error: 'data kosong' })

    const values = keys.map((_, i) => `$${i + 1}`)
    const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${values.join(', ')}) RETURNING *`
    const { rows } = await pool.query(sql, keys.map(k => data[k]))
    res.json(rows[0])
  } catch (err) {
    console.error(err)
    res.status(400).json({ error: err.message })
  }
})

// PATCH /api/:table  (update by id)
app.patch('/api/:table', async (req, res) => {
  try {
    const table = req.params.table
    assertTable(table)
    const body = req.body || {}
    const { id_col, id_val, ...data } = body
    if (!id_col || id_val === undefined) return res.status(400).json({ error: 'id_col dan id_val wajib' })
    if (!/^[a-z0-9_]+$/i.test(id_col)) throw new Error('id_col tidak valid')

    const keys = Object.keys(data).filter(k => /^[a-z0-9_]+$/i.test(k))
    if (!keys.length) return res.status(400).json({ error: 'tidak ada field yang diupdate' })

    const sets = keys.map((k, i) => `${k} = $${i + 1}`)
    const params = [...keys.map(k => data[k]), id_val]
    const sql = `UPDATE ${table} SET ${sets.join(', ')} WHERE ${id_col} = $${keys.length + 1} RETURNING *`
    const { rows } = await pool.query(sql, params)
    res.json(rows[0] || null)
  } catch (err) {
    console.error(err)
    res.status(400).json({ error: err.message })
  }
})

// DELETE /api/:table
app.delete('/api/:table', async (req, res) => {
  try {
    const table = req.params.table
    assertTable(table)
    const { id_col, id_val } = req.body || {}
    if (!id_col || id_val === undefined) return res.status(400).json({ error: 'id_col dan id_val wajib' })
    if (!/^[a-z0-9_]+$/i.test(id_col)) throw new Error('id_col tidak valid')

    const sql = `DELETE FROM ${table} WHERE ${id_col} = $1 RETURNING *`
    const { rows } = await pool.query(sql, [id_val])
    res.json({ deleted: rows.length })
  } catch (err) {
    console.error(err)
    res.status(400).json({ error: err.message })
  }
})

// POST /api/rpc/next_nomor_surat_keluar
app.post('/api/rpc/next_nomor_surat_keluar', async (req, res) => {
  try {
    const { p_kategori_id, p_tanggal } = req.body || {}
    const { rows } = await pool.query(
      'SELECT next_nomor_surat_keluar($1, $2::date) AS nomor',
      [p_kategori_id, p_tanggal || null]
    )
    res.json({ data: rows[0]?.nomor })
  } catch (err) {
    console.error(err)
    res.status(400).json({ error: err.message })
  }
})

// POST /api/rpc/next_nomor_surat_hsse
app.post('/api/rpc/next_nomor_surat_hsse', async (req, res) => {
  try {
    const { p_kategori_id, p_tanggal } = req.body || {}
    const { rows } = await pool.query(
      'SELECT next_nomor_surat_hsse($1, $2::date) AS nomor',
      [p_kategori_id, p_tanggal || null]
    )
    res.json({ data: rows[0]?.nomor })
  } catch (err) {
    console.error(err)
    res.status(400).json({ error: err.message })
  }
})

// ---------------------------------------------------------
// File upload dipasang di atas, sebelum rute /api/:table
// ---------------------------------------------------------

// SPA fallback
app.get('*', (req, res) => {
  const index = path.join(DIST, 'index.html')
  if (fs.existsSync(index)) {
    res.sendFile(index)
  } else {
    res.status(404).send('Frontend belum di-build. Jalankan npm run build dulu.')
  }
})

app.use((err, req, res, next) => {
  console.error(err)
  if (res.headersSent) return next(err)
  res.status(400).json({ error: err.message || 'Terjadi kesalahan' })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`)
  console.log(`Upload dir: ${UPLOAD_DIR}`)
  if (!process.env.DATABASE_URL) console.error('DATABASE_URL kosong')
})

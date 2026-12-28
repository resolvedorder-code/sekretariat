# Migrasi dari Supabase (VPS) ke PostgreSQL + Coolify

## Status

Aplikasi ini sudah diubah dari **Supabase Client** menjadi **backend API sendiri + PostgreSQL biasa**.

File-file penting yang ditambahkan/diubah:
- `server/index.js` — Backend Express + PostgreSQL + upload file
- `src/apiClient.js` — Pengganti `supabaseClient.js`
- `schema.sql` — Skema bersih untuk PostgreSQL (tanpa RLS/storage Supabase)
- `Dockerfile` + `docker-compose.yml` — Siap deploy di Coolify
- Semua halaman frontend sudah diarahkan ke `apiClient`

## Cara Dump Database Lama dari VPS

Karena saya tidak punya akses SSH/credential ke VPS kamu, kamu perlu menjalankan perintah ini **di VPS** (atau dari komputer yang bisa akses database Supabase self-hosted).

### Opsi 1: pg_dump langsung (paling baik)

```bash
# Masuk ke container Postgres Supabase (atau jalankan dari host jika port terbuka)
docker exec -it <nama-container-postgres-supabase> pg_dump -U postgres -d postgres --data-only --inserts > data.sql

# Atau jika pakai supabase CLI / docker compose
pg_dump "postgres://postgres:PASSWORD@localhost:5432/postgres" --data-only --inserts -f data.sql
```

### Opsi 2: Export via Supabase Studio / SQL

Di Supabase Studio → Table Editor, export masing-masing tabel ke CSV, lalu import ke PostgreSQL baru.

### Opsi 3: Beri saya credential

Kalau kamu mau saya yang dump, kirim:
- SSH host + user + key/password, **atau**
- Connection string PostgreSQL yang bisa diakses dari luar, **atau**
- File dump `.sql` yang sudah kamu generate.

## Deploy di Coolify

1. Push folder ini ke GitHub.
2. Di Coolify:
   - Buat **New Resource → Docker Compose** (atau Dockerfile).
   - Connect ke repo GitHub.
   - Set environment variable `POSTGRES_PASSWORD` (opsional, default `postgres`).
   - Deploy.
3. Setelah container Postgres jalan pertama kali, `schema.sql` akan otomatis dijalankan.
4. Import data lama:
   ```bash
   # Di dalam container app atau dari host yang bisa akses Postgres
   psql "postgres://postgres:PASSWORD@postgres:5432/surat" -f data.sql
   ```
5. File PDF yang dulu ada di Supabase Storage harus di-copy manual ke volume `uploads` (nama file harus sama dengan yang tersimpan di kolom `file_surat`).

## Environment Variables

| Variable | Keterangan |
|----------|------------|
| `DATABASE_URL` | Otomatis diisi oleh docker-compose |
| `POSTGRES_PASSWORD` | Password Postgres (opsional) |
| `VITE_API_URL` | Kosongkan jika frontend dan backend di domain yang sama (disarankan) |

## Catatan

- Aplikasi tetap **tanpa login** (langsung masuk sebagai Sekretariat), sama seperti sebelumnya.
- File upload sekarang disimpan di filesystem container (volume `uploads`), bukan Supabase Storage.
- Fungsi `next_nomor_surat_keluar` tetap ada di database.

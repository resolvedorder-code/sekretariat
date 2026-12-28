# Pengelolaan Surat — React + Supabase + Netlify

Migrasi dari aplikasi CodeIgniter 4 (PHP + MySQL) ke stack yang bisa
sepenuhnya berjalan di Netlify: **React (Vite)** untuk frontend,
**Supabase (PostgreSQL)** untuk database, auth kustom, dan penyimpanan
file PDF surat.

## Fitur yang dimigrasikan

- **Tanpa halaman login** — aplikasi otomatis masuk sebagai pegawai
  pertama berjabatan "Sekretaris" di database (akses penuh)
- Dashboard ringkasan jumlah surat masuk/keluar
- CRUD Surat Masuk & Surat Keluar (file PDF **opsional** — boleh
  diunggah atau tidak)
- Kelola disposisi per surat (tambah, hapus, tandai surat selesai)
- **Pengaturan nomor surat keluar**: kategori surat keluar dengan
  format nomor, penomoran otomatis, dan "Nomor Terakhir" yang bisa
  diatur manual per kategori
- **Pengaturan tujuan surat**: daftar induk tujuan surat keluar yang
  muncul sebagai pilihan otomatis (dropdown) saat menambah surat,
  dengan opsi menambah tujuan baru langsung dari form
- **Rekap Surat Keluar**: rekap dikelompokkan per kategori, bisa
  difilter per tahun, dan bisa diekspor ke Excel (satu sheet per
  kategori + sheet ringkasan)

Halaman-halaman untuk role pegawai biasa (Disposisi Masuk / Disposisi
Keluar) masih ada di kode (`src/pages/DisposisiMasuk.jsx`,
`DisposisiKeluar*.jsx`) dan tetap bisa diakses lewat URL langsung, tapi
tidak lagi muncul di menu karena aplikasi sekarang selalu berjalan
sebagai Sekretaris.

## 1. Siapkan database di Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** → **New query**, tempel seluruh isi file
   [`supabase/schema.sql`](./supabase/schema.sql), lalu **Run**.
   Script ini akan membuat semua tabel, fungsi login, kebijakan RLS,
   storage bucket `surat-files`, dan data contoh (4 pegawai, password
   demo untuk semuanya: **`password123`**).
3. Buka **Project Settings → API**, salin:
   - `Project URL` → jadi `VITE_SUPABASE_URL`
   - `anon public` key → jadi `VITE_SUPABASE_ANON_KEY`

## 2. Jalankan secara lokal (opsional, untuk uji coba)

```bash
npm install
cp .env.example .env
# isi .env dengan VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY dari langkah di atas
npm run dev
```

Aplikasi akan langsung terbuka sebagai Sekretaris tanpa perlu login —
pastikan tabel `pegawai` di Supabase punya minimal satu baris dengan
`id_jabatan` yang merujuk ke jabatan "Sekretaris" (sudah disediakan
oleh data contoh di `schema.sql`).

## 3. Deploy ke Netlify

**Opsi A — lewat Git (disarankan):**
1. Push folder ini ke repo GitHub/GitLab.
2. Di Netlify: **Add new site → Import an existing project**, pilih repo tsb.
3. Build command: `npm run build`, publish directory: `dist`
   (sudah otomatis terbaca dari `netlify.toml`).
4. Di **Site settings → Environment variables**, tambahkan:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy.

**Opsi B — Netlify CLI (drag & drop tanpa Git):**
```bash
npm install
npm run build
npx netlify-cli deploy --prod --dir=dist
```
(Env variable tetap perlu diisi lewat dashboard Netlify sebelum build
di Netlify, atau jalankan `npm run build` secara lokal dengan `.env`
terisi sebelum di-deploy dengan cara ini.)

## Catatan penting soal keamanan

Aplikasi ini **tidak punya halaman login sama sekali** — siapa pun
yang membuka URL-nya langsung mendapat akses penuh sebagai Sekretaris
(lihat, tambah, ubah, hapus semua surat & disposisi). Ini cocok untuk
pemakaian di jaringan internal/terbatas (mis. dibagikan lewat link
khusus ke tim kecil), tapi **tidak disarankan** untuk di-deploy
sebagai URL publik tanpa proteksi tambahan.

Beberapa opsi kalau nanti butuh proteksi:
- Batasi akses lewat Netlify (mis. Netlify Identity / password
  proteksi situs pada paket Netlify tertentu).
- Kembalikan halaman login (fungsi `login_pegawai` dan kolom
  `password` di tabel `pegawai` masih ada di `schema.sql`, hanya
  tidak dipakai lagi oleh frontend saat ini).
- Migrasi ke Supabase Auth agar kebijakan Row Level Security bisa
  membatasi akses per pengguna di level database, bukan hanya di
  frontend.

Kebijakan Row Level Security untuk tabel `surat_masuk`,
`surat_keluar`, dan `disposisi` bersifat permisif (mengizinkan
`anon key` membaca/menulis penuh) — karena itulah proteksi akses
sekarang sepenuhnya bergantung pada siapa yang tahu URL aplikasinya.

## Penomoran otomatis surat keluar

Buka menu **Pengaturan** untuk mengelola kategori surat keluar. Tiap
kategori punya:

- **Kode** — dipakai di dalam format nomor, mis. `UND` untuk Undangan
- **Format Nomor** — template bebas dengan placeholder:
  - `{nomor}` — angka urut otomatis (di-padding sesuai Panjang Nomor)
  - `{kode}` — kode kategori
  - `{bulan}` — bulan berjalan, 2 digit
  - `{bulan_romawi}` — bulan berjalan angka romawi
  - `{tahun}` — tahun berjalan, 4 digit
  
  Contoh: `{nomor}/{kode}/{bulan_romawi}/{tahun}` → `007/UND/IX/2026`
- **Panjang Nomor** — jumlah digit angka urut (mis. 3 → `007`)
- **Nomor Terakhir** — angka urut terakhir yang sudah dipakai; bisa
  diatur manual (mis. untuk mulai dari nomor tertentu, atau
  melompati beberapa nomor). Nomor berikutnya akan otomatis
  memakai angka ini + 1
- **Reset Tahunan** — kalau aktif, nomor kembali ke 1 setiap tahun baru

Saat menambah Surat Keluar, cukup pilih kategorinya — nomor surat
dibuat otomatis (atomic di sisi database, aman dipakai lebih dari
satu orang sekaligus) dan tidak bisa diketik manual. Nomor surat
tetap bisa dikoreksi manual lewat tombol **Ubah** kalau diperlukan.

## Tujuan surat keluar

Field **Tujuan** pada form Surat Keluar sekarang berupa dropdown
yang diisi dari daftar induk tujuan (dikelola di halaman
**Pengaturan**). Kalau tujuan yang dicari belum ada di daftar,
pilih **"+ Tambah tujuan baru…"**, ketik namanya, dan otomatis
tersimpan ke daftar induk untuk dipakai lagi di surat berikutnya —
tidak perlu bolak-balik ke halaman Pengaturan dulu.

## Rekap & ekspor Excel

Menu **Rekap** menampilkan surat keluar dikelompokkan per kategori,
lengkap dengan jumlah surat masing-masing dan filter tahun (berguna
kalau kategori memakai "Reset Tahunan"). Tombol **Unduh Excel**
menghasilkan file `.xlsx` dengan sheet "Ringkasan" (jumlah surat per
kategori) plus satu sheet terpisah untuk tiap kategori berisi daftar
nomor surat, tanggal, tujuan, dan perihal.

Kalau sebelumnya sudah pernah menjalankan `schema.sql` versi lama,
cukup tempel & jalankan lagi versi terbaru file ini di SQL Editor —
aman dijalankan berulang kali (idempotent), tidak akan menghapus
data yang sudah ada.

## Struktur folder

```
src/
  context/AuthContext.jsx   # state login (NIK/password via RPC)
  components/               # Layout, ProtectedRoute, Modal, StatusBadge
  pages/                    # semua halaman aplikasi
  supabaseClient.js         # koneksi Supabase + helper upload/hapus file
supabase/schema.sql         # skema database lengkap untuk Supabase
```

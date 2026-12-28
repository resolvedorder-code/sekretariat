-- =========================================================
-- Pengelolaan Surat — skema untuk Supabase (PostgreSQL)
-- Jalankan seluruh file ini di Supabase SQL Editor
-- (Project > SQL Editor > New query > paste > Run)
--
-- File ini AMAN dijalankan berulang kali (idempotent) — kalau
-- nanti ada fitur baru ditambahkan ke file ini, cukup tempel &
-- Run lagi, tidak akan error karena data/kebijakan yang sudah ada.
-- =========================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------
-- Tabel
-- ---------------------------------------------------------

create table if not exists jabatan (
  id_jabatan   serial primary key,
  nama_jabatan varchar(100) not null,
  level        int not null
);

create table if not exists pegawai (
  id_pegawai   serial primary key,
  nik          integer not null unique,
  nama_pegawai varchar(200) not null,
  id_jabatan   integer not null references jabatan(id_jabatan),
  password     text not null
);

create table if not exists surat_masuk (
  id_surat     serial primary key,
  nomor_surat  varchar(200) not null,
  tgl_kirim    date not null,
  tgl_terima   date not null,
  pengirim     varchar(200) not null,
  penerima     varchar(200) not null,
  perihal      varchar(200) not null,
  file_surat   text,
  status       varchar(10) not null default 'proses' check (status in ('proses', 'selesai'))
);

-- Kategori surat keluar: dipakai untuk penomoran otomatis.
-- Setiap kategori punya format nomor & counter sendiri-sendiri.
create table if not exists kategori_surat_keluar (
  id_kategori         serial primary key,
  nama_kategori        varchar(100) not null unique,
  kode                 varchar(20) not null,
  format_nomor         text not null default '{nomor}/{kode}/{bulan_romawi}/{tahun}',
  panjang_nomor        smallint not null default 3,
  reset_tahunan        boolean not null default true,
  reset_tahun_terakhir integer,
  counter              integer not null default 0
);

-- Tujuan surat keluar: daftar induk (master list) supaya bisa
-- dipilih otomatis lewat dropdown saat menambah surat keluar,
-- alih-alih mengetik ulang setiap kali.
create table if not exists tujuan_surat (
  id_tujuan   serial primary key,
  nama_tujuan varchar(200) not null unique,
  keterangan  text
);

create table if not exists surat_keluar (
  id_surat     serial primary key,
  nomor_surat  varchar(200) not null,
  tgl_kirim    date not null,
  tujuan       varchar(200) not null,
  perihal      varchar(200) not null,
  file_surat   text,
  id_kategori  integer references kategori_surat_keluar(id_kategori)
);

-- Untuk instalasi yang sudah lebih dulu ada (sebelum fitur
-- kategori ditambahkan), pastikan kolomnya tetap ditambahkan:
alter table surat_keluar add column if not exists id_kategori integer references kategori_surat_keluar(id_kategori);

-- File surat kini opsional (boleh tidak diunggah), baik untuk
-- instalasi baru maupun yang sudah ada sebelumnya:
alter table surat_masuk alter column file_surat drop not null;
alter table surat_keluar alter column file_surat drop not null;

create table if not exists disposisi (
  id_disposisi         serial primary key,
  id_surat             integer not null references surat_masuk(id_surat) on delete cascade,
  id_pegawai_pengirim  integer not null references pegawai(id_pegawai),
  id_pegawai_penerima  integer not null references pegawai(id_pegawai),
  tgl_disposisi        timestamptz not null default now(),
  keterangan           text not null
);

-- ---------------------------------------------------------
-- Data awal (setara db_letter.sql pada aplikasi lama)
-- Password demo untuk semua pegawai di bawah: "password123"
-- (di aplikasi lama tersimpan sebagai MD5 dari "password";
--  di sini di-hash ulang dengan bcrypt yang jauh lebih aman)
-- ---------------------------------------------------------

insert into jabatan (id_jabatan, nama_jabatan, level) values
  (1, 'Sekretariat', 1),
  (2, 'Kepala Marketing', 2),
  (3, 'Supervisor', 3),
  (4, 'Pegawai', 4)
on conflict (id_jabatan) do nothing;

insert into pegawai (id_pegawai, nik, nama_pegawai, id_jabatan, password) values
  (1, 999, 'Christian Doxa Hamasiah', 1, crypt('password123', gen_salt('bf'))),
  (2, 888, 'Felix Satya', 2, crypt('password123', gen_salt('bf'))),
  (3, 777, 'Armaningtyas Utami', 3, crypt('password123', gen_salt('bf'))),
  (4, 666, 'M. Miftahul Iqbal Albana', 4, crypt('password123', gen_salt('bf')))
on conflict (id_pegawai) do nothing;

-- Contoh kategori surat keluar (hapus/ubah lewat halaman Pengaturan)
insert into kategori_surat_keluar (nama_kategori, kode, format_nomor, panjang_nomor, reset_tahunan) values
  ('Umum', 'UM', '{nomor}/{kode}/{bulan_romawi}/{tahun}', 3, true),
  ('Undangan', 'UND', '{nomor}/{kode}/{bulan_romawi}/{tahun}', 3, true)
on conflict (nama_kategori) do nothing;

select setval(pg_get_serial_sequence('jabatan', 'id_jabatan'), (select max(id_jabatan) from jabatan));
select setval(pg_get_serial_sequence('pegawai', 'id_pegawai'), (select max(id_pegawai) from pegawai));
select setval(pg_get_serial_sequence('kategori_surat_keluar', 'id_kategori'), (select max(id_kategori) from kategori_surat_keluar));

-- ---------------------------------------------------------
-- Fungsi login (menggantikan pengecekan password di PHP)
-- Berjalan sebagai SECURITY DEFINER sehingga bisa membaca
-- kolom password meski kolom itu tidak diekspos ke anon key.
-- ---------------------------------------------------------

create or replace function login_pegawai(p_nik integer, p_password text)
returns table (
  id_pegawai   integer,
  nik          integer,
  nama_pegawai varchar,
  id_jabatan   integer,
  nama_jabatan varchar,
  level        integer
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  select p.id_pegawai, p.nik, p.nama_pegawai, p.id_jabatan, j.nama_jabatan, j.level
  from pegawai p
  join jabatan j on j.id_jabatan = p.id_jabatan
  where p.nik = p_nik
    and p.password = crypt(p_password, p.password);
end;
$$;

revoke all on function login_pegawai(integer, text) from public;
grant execute on function login_pegawai(integer, text) to anon, authenticated;

-- ---------------------------------------------------------
-- Fungsi penomoran otomatis surat keluar
--
-- Menaikkan counter kategori secara atomic (aman dipakai
-- bersamaan oleh >1 pengguna) lalu merangkai nomor surat sesuai
-- format_nomor kategori tsb. Placeholder yang didukung:
--   {nomor}         -> angka urut, di-padding sesuai panjang_nomor
--   {kode}          -> kode kategori (mis. "UND")
--   {bulan}         -> bulan dari tanggal surat (atau hari ini), 2 digit
--   {bulan_romawi}  -> bulan dari tanggal surat angka romawi
--   {tahun}         -> tahun dari tanggal surat (atau hari ini), 4 digit
-- p_tanggal opsional: jika diisi (mis. backdate), bulan/tahun diambil
-- dari tanggal itu, bukan dari hari ini. Counter tetap global per kategori.
-- Kalau reset_tahunan = true, counter otomatis kembali ke 1
-- setiap kali tahun (berdasarkan p_tanggal / hari ini) berganti.
-- ---------------------------------------------------------

-- Hapus overload lama (1 arg) jika ada, diganti versi 2 arg
drop function if exists next_nomor_surat_keluar(integer);

create or replace function next_nomor_surat_keluar(p_kategori_id integer, p_tanggal date default null)
returns text
language plpgsql
as $$
declare
  v_kategori     kategori_surat_keluar%rowtype;
  v_ref          date := coalesce(p_tanggal, current_date);
  v_year         int := extract(year from v_ref)::int;
  v_month        int := extract(month from v_ref)::int;
  v_roman        text;
  v_nomor_str    text;
  v_result       text;
begin
  select * into v_kategori from kategori_surat_keluar where id_kategori = p_kategori_id for update;

  if not found then
    raise exception 'Kategori surat keluar tidak ditemukan.';
  end if;

  -- Reset ke 1 HANYA jika reset tahunan aktif DAN sudah pernah
  -- tercatat tahun sebelumnya yang BERBEDA dari tahun referensi.
  -- Jika reset_tahun_terakhir masih NULL, JANGAN reset (hormati
  -- "Nomor Terakhir" yang diset manual di Pengaturan).
  if v_kategori.reset_tahunan
     and v_kategori.reset_tahun_terakhir is not null
     and v_kategori.reset_tahun_terakhir is distinct from v_year
  then
    update kategori_surat_keluar
      set counter = 1, reset_tahun_terakhir = v_year
      where id_kategori = p_kategori_id
      returning counter into v_kategori.counter;
  else
    update kategori_surat_keluar
      set counter = counter + 1,
          reset_tahun_terakhir = coalesce(reset_tahun_terakhir, v_year)
      where id_kategori = p_kategori_id
      returning counter into v_kategori.counter;
  end if;

  v_nomor_str := lpad(v_kategori.counter::text, v_kategori.panjang_nomor, '0');

  v_roman := case v_month
    when 1 then 'I' when 2 then 'II' when 3 then 'III' when 4 then 'IV'
    when 5 then 'V' when 6 then 'VI' when 7 then 'VII' when 8 then 'VIII'
    when 9 then 'IX' when 10 then 'X' when 11 then 'XI' when 12 then 'XII'
  end;

  v_result := v_kategori.format_nomor;
  v_result := replace(v_result, '{nomor}', v_nomor_str);
  v_result := replace(v_result, '{kode}', v_kategori.kode);
  v_result := replace(v_result, '{bulan_romawi}', v_roman);
  v_result := replace(v_result, '{bulan}', lpad(v_month::text, 2, '0'));
  v_result := replace(v_result, '{tahun}', v_year::text);

  return v_result;
end;
$$;

grant execute on function next_nomor_surat_keluar(integer, date) to anon, authenticated;

-- ---------------------------------------------------------
-- Row Level Security
--
-- CATATAN PENTING: aplikasi ini TIDAK memakai Supabase Auth
-- (tidak ada halaman login sama sekali), jadi Postgres tidak
-- tahu "siapa yang sedang mengakses" saat RLS dievaluasi.
-- Kebijakan di bawah karena itu bersifat permisif (mengizinkan
-- anon key membaca/menulis tabel operasional). Kolom password
-- pada `pegawai` tetap disembunyikan dari anon key.
-- Jika nanti perlu kontrol akses yang lebih ketat, langkah
-- lanjutannya adalah migrasi ke Supabase Auth.
-- ---------------------------------------------------------

alter table jabatan enable row level security;
alter table pegawai enable row level security;
alter table surat_masuk enable row level security;
alter table surat_keluar enable row level security;
alter table disposisi enable row level security;
alter table kategori_surat_keluar enable row level security;
alter table tujuan_surat enable row level security;

drop policy if exists "jabatan read" on jabatan;
create policy "jabatan read" on jabatan for select using (true);

drop policy if exists "pegawai read" on pegawai;
create policy "pegawai read" on pegawai for select using (true);
-- Batasi kolom yang boleh dibaca lewat anon/authenticated key:
-- kolom password TIDAK termasuk, jadi tidak akan pernah
-- terkirim ke browser lewat query biasa.
revoke select on pegawai from anon, authenticated;
grant select (id_pegawai, nik, nama_pegawai, id_jabatan) on pegawai to anon, authenticated;

drop policy if exists "surat_masuk all" on surat_masuk;
create policy "surat_masuk all" on surat_masuk for all using (true) with check (true);

drop policy if exists "surat_keluar all" on surat_keluar;
create policy "surat_keluar all" on surat_keluar for all using (true) with check (true);

drop policy if exists "disposisi all" on disposisi;
create policy "disposisi all" on disposisi for all using (true) with check (true);

drop policy if exists "kategori_surat_keluar all" on kategori_surat_keluar;
create policy "kategori_surat_keluar all" on kategori_surat_keluar for all using (true) with check (true);

drop policy if exists "tujuan_surat all" on tujuan_surat;
create policy "tujuan_surat all" on tujuan_surat for all using (true) with check (true);

-- ---------------------------------------------------------
-- Storage bucket untuk file PDF surat
-- (menggantikan folder uploads/ pada aplikasi PHP lama,
--  karena Netlify tidak punya filesystem persisten)
-- ---------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('surat-files', 'surat-files', true)
on conflict (id) do nothing;

drop policy if exists "surat-files public read" on storage.objects;
create policy "surat-files public read"
  on storage.objects for select
  using (bucket_id = 'surat-files');

drop policy if exists "surat-files anon upload" on storage.objects;
create policy "surat-files anon upload"
  on storage.objects for insert
  with check (bucket_id = 'surat-files');

drop policy if exists "surat-files anon update" on storage.objects;
create policy "surat-files anon update"
  on storage.objects for update
  using (bucket_id = 'surat-files');

drop policy if exists "surat-files anon delete" on storage.objects;
create policy "surat-files anon delete"
  on storage.objects for delete
  using (bucket_id = 'surat-files');

-- ---------------------------------------------------------
-- Profil: kolom foto_profil pada pegawai
-- ---------------------------------------------------------
alter table pegawai add column if not exists foto_profil text;

-- Izinkan update nama & foto lewat anon key (tanpa menyentuh password)
drop policy if exists "pegawai update profile" on pegawai;
create policy "pegawai update profile" on pegawai
  for update using (true) with check (true);

grant update (nama_pegawai, foto_profil) on pegawai to anon, authenticated;
grant select (id_pegawai, nik, nama_pegawai, id_jabatan, foto_profil) on pegawai to anon, authenticated;

-- =========================================================
-- Pengelolaan Surat — skema untuk PostgreSQL biasa
-- (siap dipakai dengan Coolify / docker-compose)
-- Jalankan sekali saat database baru dibuat.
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
  password     text not null,
  foto_profil  text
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

create table if not exists tujuan_surat (
  id_tujuan   serial primary key,
  nama_tujuan varchar(200) not null unique,
  keterangan  text
);

create table if not exists surat_keluar (
  id_surat     serial primary key,
  id_kategori  integer references kategori_surat_keluar(id_kategori),
  nomor_surat  varchar(200) not null,
  tgl_kirim    date not null,
  tujuan       varchar(200) not null,
  perihal      varchar(200) not null,
  file_surat   text
);

create table if not exists disposisi (
  id_disposisi         serial primary key,
  id_surat             integer not null references surat_masuk(id_surat) on delete cascade,
  id_pegawai_pengirim  integer not null references pegawai(id_pegawai),
  id_pegawai_penerima  integer not null references pegawai(id_pegawai),
  tgl_disposisi        timestamptz not null default now(),
  keterangan           text not null
);

-- ---------------------------------------------------------
-- Data contoh (bisa dihapus setelah migrasi data asli)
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

insert into kategori_surat_keluar (nama_kategori, kode, format_nomor, panjang_nomor, reset_tahunan) values
  ('Umum', 'UM', '{nomor}/{kode}/{bulan_romawi}/{tahun}', 3, true),
  ('Undangan', 'UND', '{nomor}/{kode}/{bulan_romawi}/{tahun}', 3, true)
on conflict (nama_kategori) do nothing;

-- Set sequence ke nilai max (agar insert berikutnya tidak bentrok)
select setval(pg_get_serial_sequence('jabatan', 'id_jabatan'), coalesce((select max(id_jabatan) from jabatan), 1));
select setval(pg_get_serial_sequence('pegawai', 'id_pegawai'), coalesce((select max(id_pegawai) from pegawai), 1));
select setval(pg_get_serial_sequence('kategori_surat_keluar', 'id_kategori'), coalesce((select max(id_kategori) from kategori_surat_keluar), 1));

-- ---------------------------------------------------------
-- Fungsi penomoran otomatis surat keluar
-- ---------------------------------------------------------

create or replace function next_nomor_surat_keluar(p_kategori_id integer, p_tanggal date default null)
returns text
language plpgsql
as $$
declare
  v_kategori kategori_surat_keluar%rowtype;
  v_date date := coalesce(p_tanggal, current_date);
  v_year int := extract(year from v_date);
  v_month int := extract(month from v_date);
  v_nomor_str text;
  v_roman text;
  v_result text;
begin
  select * into v_kategori
  from kategori_surat_keluar
  where id_kategori = p_kategori_id
  for update;

  if not found then
    raise exception 'Kategori surat keluar tidak ditemukan.';
  end if;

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

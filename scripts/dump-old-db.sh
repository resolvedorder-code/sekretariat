#!/bin/bash
# Script bantuan untuk dump data dari Supabase self-hosted di VPS
# Jalankan di VPS kamu (bukan di sini)

echo "=== Dump data dari Supabase self-hosted ==="
echo ""
echo "1. Cari container Postgres:"
echo "   docker ps | grep postgres"
echo ""
echo "2. Dump data saja (tanpa schema):"
echo "   docker exec <container-postgres> pg_dump -U postgres -d postgres \\"
echo "     --data-only --inserts \\"
echo "     --table=jabatan --table=pegawai --table=surat_masuk \\"
echo "     --table=surat_keluar --table=disposisi \\"
echo "     --table=kategori_surat_keluar --table=tujuan_surat \\"
echo "     > data-migrasi.sql"
echo ""
echo "3. Copy file data-migrasi.sql ke komputer, lalu import ke Postgres baru:"
echo "   psql \"\$DATABASE_URL\" -f data-migrasi.sql"
echo ""
echo "Atau kirim file data-migrasi.sql ke saya untuk saya masukkan ke project."

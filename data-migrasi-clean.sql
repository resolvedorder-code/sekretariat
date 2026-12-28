--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: jabatan; Type: TABLE DATA; Schema: app2; Owner: postgres
--

INSERT INTO jabatan VALUES (1, 'Sekretaris', 1);
INSERT INTO jabatan VALUES (2, 'Kepala Marketing', 2);
INSERT INTO jabatan VALUES (3, 'Supervisor', 3);
INSERT INTO jabatan VALUES (4, 'Pegawai', 4);


--
-- Data for Name: pegawai; Type: TABLE DATA; Schema: app2; Owner: postgres
--

INSERT INTO pegawai VALUES (2, 888, 'Felix Satya', 2, '$2a$06$jGSqCrNx5S9uPArRvaCVgeKG2b57ejOtFLnIT0mur6ejrIQ0qRbpa');
INSERT INTO pegawai VALUES (3, 777, 'Armaningtyas Utami', 3, '$2a$06$SmBMxNcw.fqX0PnBCxavaOGWmnCvGfpZTLfLS2FqNreH78ypp1XBO');
INSERT INTO pegawai VALUES (4, 666, 'M. Miftahul Iqbal Albana', 4, '$2a$06$Gn6yXqf02TtmpNq8Iup3ee8/VFJGBfaMv7AiyEgNk5oDZTQe4jSHi');
INSERT INTO pegawai VALUES (1, 9999, 'Sekretariat BaraniAm', 1, '$2a$06$uuU7y5vgjTLLvtpEDM4M1usgdHEmvlKfv/ASDmJV/5sa3HvOuw.Nu');


--
-- Data for Name: surat_masuk; Type: TABLE DATA; Schema: app2; Owner: postgres
--

INSERT INTO surat_masuk VALUES (1, 'S-872/P2DK/KPP.2001/2026', '2026-09-28', '2026-10-01', 'KPP PRATAMA JAKARTA MATRAMAN', 'IBU KIA ASCOM', 'PERMINTAAN PENJELASAN', '6d0a3e9f-8b88-484e-9166-c23d527b82d2.pdf', 'selesai');
INSERT INTO surat_masuk VALUES (2, 'S-873/P2DK/KPP.2001/2026', '2026-09-29', '2026-10-01', 'KPP PRATAMA JAKARTA MATRAMAN', 'IBU KIA ASCOM', 'PERMINTAAN PENJELASAN', '189d36b7-29e6-49d1-afe0-13511d0c5cc6.pdf', 'selesai');
INSERT INTO surat_masuk VALUES (4, '4315/DAN.00.01/F31000000/2026', '2026-10-15', '2026-10-20', 'UIP2B JAMALI ', 'Bu Kia', 'Surat Permohonan Penawaran Harga Pekerjaan Pemeliharaan Atap Gedung Pengadaan PT PLN (Persero) UIP2B JAMALI', 'c19bf789-56c0-44b7-a6f0-73f91e6493b5.pdf', 'proses');
INSERT INTO surat_masuk VALUES (3, '384/LL/X/2026', '2026-10-08', '2026-10-08', 'UNELEC INDONESIA (UNINDO)', 'Yan Firman', 'Invoice UNELEC INDONESIA (UNINDO) Inside Check UPT PLGDG', 'b55a9ec9-41dd-49c2-87d2-b0d7bafa01e8.pdf', 'selesai');
INSERT INTO surat_masuk VALUES (5, '0474/TT/FIN/X/2026', '2026-10-26', '2026-10-26', 'PT STAL TEKNIKA', 'PT BARANI AGUNG MANDIRI', 'PERMOHONAN PEMBAYARAN ', 'd586f3b2-b369-4e8d-8e58-9086dd0c3ca7.pdf', 'selesai');


--
-- Data for Name: disposisi; Type: TABLE DATA; Schema: app2; Owner: postgres
--

INSERT INTO disposisi VALUES (1, 3, 1, 1, '2026-10-10 08:43:06.669018+00', 'Proses Pembayaran ');
INSERT INTO disposisi VALUES (2, 4, 1, 1, '2026-10-20 04:36:28.540612+00', 'Proses Penawaran');
INSERT INTO disposisi VALUES (3, 5, 1, 1, '2026-10-26 13:41:23.907593+00', 'DI SIMPAN DI BINDER TAGIHAN');


--
-- Data for Name: kategori_surat_keluar; Type: TABLE DATA; Schema: app2; Owner: postgres
--

INSERT INTO kategori_surat_keluar VALUES (1, 'Penawaran Harga', 'SPH', '{nomor}/BAM-{kode}/{bulan_romawi}/{tahun}', 3, true, 2026, 81);
INSERT INTO kategori_surat_keluar VALUES (16, 'Surat Pernyataan Rekening', 'REK', '{nomor}/BAM/PN/{kode}/{bulan_romawi}/{tahun}', 4, true, 2026, 47);
INSERT INTO kategori_surat_keluar VALUES (2, 'Undangan', 'UND', '{nomor}/PR/{kode}/{bulan_romawi}/{tahun}', 4, true, NULL, 6005);
INSERT INTO kategori_surat_keluar VALUES (12, 'Surat Keluar Umum Eksternal', 'MUM', '{nomor}/BAM/{kode}/{bulan_romawi}/{tahun}', 4, true, 2026, 1058);
INSERT INTO kategori_surat_keluar VALUES (14, 'Surat Keterangan Internal', 'KET', '{nomor}/a/BAM/{kode}/{bulan_romawi}/{tahun}', 4, true, 2026, 20);
INSERT INTO kategori_surat_keluar VALUES (19, 'Surat Keterangan LAIN LAIN', 'KET', '{nomor}/BAM/{kode}/UM/{bulan_romawi}/{tahun}', 3, true, 2026, 56);
INSERT INTO kategori_surat_keluar VALUES (15, 'SURAT INFORMASI HARGA PLN', 'IH', '{nomor}/BAM/{kode}/{bulan_romawi}/{tahun}', 3, true, 2026, 39);
INSERT INTO kategori_surat_keluar VALUES (18, 'Surat Keterangan Selesai Pekerjaan', 'KET', '{nomor}/b/BAM/{kode}/PP/{bulan_romawi}/{tahun}', 3, true, 2026, 76);
INSERT INTO kategori_surat_keluar VALUES (13, 'Surat Permohonan Pemeriksaan', 'PER', '{nomor}/BAM/{kode}/PP/{bulan_romawi}/{tahun}', 3, true, 2026, 57);
INSERT INTO kategori_surat_keluar VALUES (20, 'Surat Pernyataan Garansi', 'PN', '{nomor}/BAM/{kode}/GR/{bulan_romawi}/{tahun}', 3, true, 2026, 56);
INSERT INTO kategori_surat_keluar VALUES (11, 'Surat Keterangan Garansi ', 'KET', '{nomor}/BAM/{kode}/GR/{bulan_romawi}/{tahun}', 3, true, 2026, 64);
INSERT INTO kategori_surat_keluar VALUES (5, 'Permohonan Bayar', 'SPP', '{nomor}/BAM-{kode}/{bulan_romawi}/{tahun}', 3, true, 2026, 77);
INSERT INTO kategori_surat_keluar VALUES (17, 'Surat Keterangan Rekening', 'KET', '{nomor}/b/BAM/{kode}/REK/{bulan_romawi}/{tahun}', 4, true, 2026, 69);
INSERT INTO kategori_surat_keluar VALUES (3, 'Surat Permohonan Umum', 'PER', '{nomor}/BAM/{kode}/UM/{bulan_romawi}/{tahun}', 4, true, 2026, 49);
INSERT INTO kategori_surat_keluar VALUES (9, 'Surat Pernyataan Eksternal', 'PN', '{nomor}/OPS/BAM/{kode}/{bulan_romawi}/{tahun}', 4, true, 2026, 55);


--
-- Data for Name: surat_keluar; Type: TABLE DATA; Schema: app2; Owner: postgres
--

INSERT INTO surat_keluar VALUES (2, '1067/BAM-SPH/IX/2026', '2026-09-29', 'UP2B Jawa Barat', 'Penawaran Harga', NULL, 1);
INSERT INTO surat_keluar VALUES (7, '0041/BAM/SPP/PLN/X/2026', '2026-10-01', 'UP2B Jawa Barat', 'Permohonan Pembayaran SPK 0014.SPK/DAN.01.03/F31030000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (8, '0042/BAM/SPP/PLN/X/2026', '2026-10-01', 'UPT Pulogadung', 'PERMOHONAN PEMBAYARAN 0171.SPK/DAN.01.03/NR/F32010000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (10, '0041/OPS/BAM/PER/X/2026', '2026-10-05', 'UPT Durikosambi', 'Surat Permohonan Pemeriksaan Pekerjaan 099.SPK/DAN.01.03/F32020000/2026', NULL, 13);
INSERT INTO surat_keluar VALUES (9, '0060/OPS/b/BAM/KET/X/2026', '2026-10-05', 'UPT Durikosambi', 'Surat Keterangan Selesai Pekerjaan 099.SPK/DAN.01.03/F32020000/2026', NULL, 11);
INSERT INTO surat_keluar VALUES (11, '0043/BAM/SPP/X/2026', '2026-10-01', 'UPT Pulogadung', 'Permohonan Bayar 0166.SPK/DAN.01.03/R/F32010000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (48, '0061/b/BAM/KET/X/2026', '2026-10-29', 'KPP PRATAMA JAKARTA MATRAMAN', 'Tanggapan atas Surat Permintaan Penjelasan atas Data dan/atau Keterangan   (SP2DK) Tahun Pajak 2023', NULL, 11);
INSERT INTO surat_keluar VALUES (42, '0048/BAM-SPP/X/2026', '2026-10-22', 'UPT Durikosambi', 'Permohonan Bayar 063.SPK/DAN.01.02/F32020000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (5, '0040/BAM/SPP/PLN/X/2026', '2026-10-05', 'UIT JBT', 'PERMOHONAN PEMBAYARAN SPK   6117/DAN.01.02/F33000000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (4, '0039/BAM/SPP/PLN/X/2026', '2026-10-01', 'UPT Pulogadung', 'Permohonan Pembayaran SPK 0081.SPK/DAN.01.03/NR/F32010000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (12, '0068/BAM-SPH/X/2026', '2026-10-08', 'UPT Cawang', 'Penawaran Harga Pengujian dan Assesment Sistem Kesiapsiagaan dan Respons Operasional terhadap Kondisi Darurat di UPT Cawang', NULL, 1);
INSERT INTO surat_keluar VALUES (13, '0040/OPS/BAM/PN/X/2026', '2026-10-08', 'UPT Cawang', 'Surat Pernyataan Rekening PENGUJIAN DAN ASSESMENT SISTEM KESIAPSIAGAAN DAN RESPONS OPERASIONAL TERHADAP KONDISI DARURAT DI UPT CAWANG', NULL, 9);
INSERT INTO surat_keluar VALUES (14, '0069/BAM-SPH/X/2026', '2026-10-08', 'UIP2B Jawa Madura Bali', 'Penawaran Harga PEKERJAAN PEMELIHARAAN ATAP GEDUNG PENGADAAN PT PLN (PERSERO) UIP2B JAMALI', NULL, 1);
INSERT INTO surat_keluar VALUES (15, '0044/BAM-SPP/X/2026', '2026-10-09', 'UPT Durikosambi', 'Permohonan Pembayaran 099.SPK/DAN.01.03/F32020000/2026 tanggal 17 Juni 2026  ', NULL, 5);
INSERT INTO surat_keluar VALUES (16, '0041/OPS/BAM/PN/X/2026', '2026-10-09', 'UPT Durikosambi', 'Pernyataan Masa Pemeliharaan', NULL, 9);
INSERT INTO surat_keluar VALUES (17, '0070/BAM-SPH/X/2026', '2026-10-13', 'UPT Pulogadung', 'Penawaran Harga PEKERJAAN PERBAIKAN KERUSAKAN POMPA DAN SALURAN AIR BERSIH KANTOR UPT PULOGADUNG', NULL, 1);
INSERT INTO surat_keluar VALUES (18, '0071/BAM-SPH/X/2026', '2026-10-13', 'UP2B Jawa Tengah dan DIY', 'Penawaran Harga MIGRASI OLS ADAPTIF BOYOLALI DAN PEMALANG', NULL, 1);
INSERT INTO surat_keluar VALUES (19, '0040/OPS/BAM/PN/REK/X/2026', '2026-10-13', 'UPT Pulogadung', 'Pernyataan Rekening PEKERJAAN PERBAIKAN KERUSAKAN POMPA DAN SALURAN AIR BERSIH KANTOR UPT PULOGADUNG', NULL, 16);
INSERT INTO surat_keluar VALUES (43, '0044/BAM/PER/PP/X/2026', '2026-10-16', 'UP2B Jawa Tengah dan DIY', 'Permohonan Pemeriksaan 0017.SPK/DAN.01.03/F31040000/2026', NULL, 13);
INSERT INTO surat_keluar VALUES (49, '0062/b/BAM/KET/X/2026', '2026-10-29', 'KPP PRATAMA JAKARTA MATRAMAN', 'Tanggapan atas Surat Permintaan Penjelasan atas Data dan/atau Keterangan   (SP2DK) Tahun Pajak 2024', NULL, 11);
INSERT INTO surat_keluar VALUES (20, '0072/BAM-SPH/IX/2026', '2026-09-28', 'UPT Pulogadung', 'Penawaran Harga Anomali ', NULL, 1);
INSERT INTO surat_keluar VALUES (21, '0059/b/BAM/KET/PP/X/2026', '2026-10-13', 'UPT Gandul', 'Ket Selesai 0106.SPKPJ/DAN.01.03/F32060000/2026', NULL, 18);
INSERT INTO surat_keluar VALUES (25, '0058/b/BAM/KET/REK/X/2026', '2026-10-13', 'UP2B Jawa Tengah dan DIY', 'Keterangan Bank MIGRASI OLS ADAPTIF BOYOLALI DAN PEMALANG', NULL, 17);
INSERT INTO surat_keluar VALUES (26, '0060/b/BAM/KET/PP/X/2026', '2026-10-13', 'UPT Durikosambi', 'Surat Keterangan Selesai Pekerjaan 163.SPK/DAN.01.02/F32020000/2026', NULL, 18);
INSERT INTO surat_keluar VALUES (27, '0045/BAM-SPP/X/2026', '2026-10-14', 'UPT Durikosambi', 'Permohonan Bayar 163.SPK/DAN.01.02/F32020000/2026 ', NULL, 5);
INSERT INTO surat_keluar VALUES (28, '0042/OPS/BAM/PN/X/2026', '2026-10-14', 'UPT Durikosambi', 'Surat Pernyataan Pemeliharaan 163.SPK/DAN.01.02/F32020000/2026', NULL, 9);
INSERT INTO surat_keluar VALUES (30, '0046/BAM-SPP/X/2026', '2026-10-14', 'UPT Gandul', 'Permohonan Pembayaran 0022.SPKPB/DAN.01.01/F32060000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (31, '0042/BAM/PN/REK/IX/2026', '2026-09-28', 'UPT Pulogadung', 'Pernyataan Rekening PENYELESAIAN ANOMALI GARDU INDUK, JARINGAN, DAN PROTEKSI DI ULTG ANCOL PERIODE 3 TAHUN 2026', NULL, 16);
INSERT INTO surat_keluar VALUES (34, '0043/BAM/PER/PP/X/2026', '2026-10-16', 'UP2B Jawa Timur', 'Surat Permohonan Pemeriksaan', NULL, 13);
INSERT INTO surat_keluar VALUES (35, '0062/b/BAM/KET/PP/X/2026', '2026-10-20', 'UPT Durikosambi', 'Keterangan Selesai Pekerjaan Pelatihan Simulasi Tanggap Darurat Kebakaran, Pelatihan Simulasi Tanggap Darurat Banjir, Pelatihan Simulasi Ancaman Teror UPT Durikosambi Tahun 2026', NULL, 18);
INSERT INTO surat_keluar VALUES (36, '0063/b/BAM/KET/PP/X/2026', '2026-10-20', 'UPT Durikosambi', 'Keterangan Selesai Pekerjaan PERBAIKAN KEBOCORAN GAS SF6 KOMPARTEMEN PMT TRAFO #1 FASA T DAN TRAFO #2 FASA S DI GIS NEW SENAYAN', NULL, 18);
INSERT INTO surat_keluar VALUES (37, '0073/BAM-SPH/X/2026', '2026-10-21', 'UP2B DKI Jakarta dan Banten', 'Penawaran Harga PEMELIHARAAN DAN PERBAIKAN PERALATAN TELEKOMUNIKASI OUTDOOR', NULL, 1);
INSERT INTO surat_keluar VALUES (38, '0059/b/BAM/KET/REK/X/2026', '2026-10-21', 'UP2B DKI Jakarta dan Banten', 'Keterangan Bank PEMELIHARAAN DAN PERBAIKAN PERALATAN TELEKOMUNIKASI OUTDOOR', NULL, 17);
INSERT INTO surat_keluar VALUES (39, '0047/BAM-SPP/X/2026', '2026-10-21', 'UPT Durikosambi', 'PERMOHONAN BAYAR PERBAIKAN KEBOCORAN GAS SF6 KOMPARTEMEN PMT TRAFO #1 FASA T DAN TRAFO#2 FASA S DI GIS NEW SENAYAN', NULL, 5);
INSERT INTO surat_keluar VALUES (40, '0044/OPS/BAM/PN/X/2026', '2026-10-21', 'UPT Durikosambi', 'Pernyataan Masa Pemeliharaan 138.SPK/DAN.01.03/F32020000/2026    ', NULL, 9);
INSERT INTO surat_keluar VALUES (41, '0045/OPS/BAM/PN/X/2026', '2026-10-22', 'UPT Durikosambi', 'Pernyataan Masa Pemeliharaan 063.SPK/DAN.01.02/F32020000/2026', NULL, 9);
INSERT INTO surat_keluar VALUES (44, '0064/b/BAM/KET/PP/X/2026', '2026-10-22', 'UPT Cawang', 'Surat Keterangan Selesai Pekerjaan 0148.SPK/DAN.01.03/F32040000/2026 ', NULL, 18);
INSERT INTO surat_keluar VALUES (29, '0061/b/BAM/KET/PP/X/2026', '2026-10-15', 'UPT Cawang', 'Re-Date Surat Keterangan Selesai Pekerjaan 0148.SPK/DAN.01.03/F32040000/2026', NULL, 18);
INSERT INTO surat_keluar VALUES (45, '0045/BAM/PER/PP/X/2026', '2026-10-20', 'UIP2B Jawa Madura Bali', 'Surat Permohonan Pemeriksaan Pekerjaan 0013.SPK/DAN.01.03/F31000000/2026', NULL, 13);
INSERT INTO surat_keluar VALUES (50, '0041/UM/BAM/PER/X/2026', '2026-10-30', 'UP2B Jawa Timur', 'Surat Permohonan Ijin Jalur Padam GI WONOKROMO  ', NULL, 3);
INSERT INTO surat_keluar VALUES (51, '0065/b/BAM/KET/PP/X/2026', '2026-10-30', 'UPT Pulogadung', ' 0218.SPK/DAN.01.03/R/F32010000/2026', 'a320548b-0e0a-4da3-aabb-20830d496e4d.pdf', 18);
INSERT INTO surat_keluar VALUES (47, '0040/UM/BAM/PER/X/2026', '2026-10-26', 'UIP2B Jawa Madura Bali', 'izin padam GI Paiton', 'eb69484a-986b-4a02-87a1-24d849df4e14.pdf', 3);
INSERT INTO surat_keluar VALUES (46, '0039/UM/BAM/PER/X/2026', '2026-10-23', 'UP2B Jawa Timur', 'Surat Permohonan Ijin Jalur Tanpa Padam', 'c4f02747-ffcf-4efa-b114-dfb6abd78096.pdf', 3);
INSERT INTO surat_keluar VALUES (52, '0042/UM/BAM/PER/X/2026', '2026-10-30', 'UP2B Jawa Timur', 'Surat Informasi Pengiriman Material 0876/DAN.01.01/F31050000/2026 ', NULL, 3);
INSERT INTO surat_keluar VALUES (53, '0046/BAM/PER/PP/XI/2026', '2026-11-02', 'UP2B Jawa Timur', 'Permohonan Pemeriksaan 0876/DAN.01.01/F31050000/2026 ', NULL, 13);
INSERT INTO surat_keluar VALUES (55, '050/BAM-SPP/XI/2026', '2026-11-02', 'UPT Cawang', 'PERMOHONAN BAYAR', NULL, 5);
INSERT INTO surat_keluar VALUES (57, '051/BAM-SPP/XI/2026', '2026-11-03', 'UIP2B Jawa Madura Bali', 'PENGADAAN & JASA O&M PERALATAN PMU', NULL, 5);
INSERT INTO surat_keluar VALUES (58, '0046/OPS/BAM/PN/XI/2026', '2026-11-05', 'UPT Bandung', 'Surat Pernyataan Tanggung Jawab 012.SPKPB/DAN.01.01/UPTBDG/2026 ', NULL, 9);
INSERT INTO surat_keluar VALUES (59, '0047/OPS/BAM/PN/XI/2026', '2026-11-05', 'UPT Bandung', 'SURAT PERNYATAAN JAMINAN BARANG BARU 100% DAN ASLI 012.SPKPB/DAN.01.01/UPTBDG/2026', NULL, 9);
INSERT INTO surat_keluar VALUES (60, '0063/b/BAM/KET/XI/2026', '2026-11-05', 'UPT Bandung', 'SURAT GARANSI BARANG 012.SPKPB/DAN.01.01/UPTBDG/2026 ', NULL, 11);
INSERT INTO surat_keluar VALUES (61, '0064/b/BAM/KET/XI/2026', '2026-11-05', 'UPT Bandung', 'SURAT KET ASAL USUL BARANG 012.SPKPB/DAN.01.01/UPTBDG/2026', NULL, 11);
INSERT INTO surat_keluar VALUES (62, '0047/BAM/PER/PP/XI/2026', '2026-11-05', 'UPT Bandung', 'PERMOHONAN PEMERIKSAAN 012.SPKPB/DAN.01.01/UPTBDG/2026 ', NULL, 13);
INSERT INTO surat_keluar VALUES (63, '0057/BAM/MUM/X/2026', '2026-10-29', 'UPT Bandung', 'Informasi Pengiriman dan  Permohonan Pemeriksaan 012.SPKPB/DAN.01.01/UPTBDG/2026 ', NULL, 12);
INSERT INTO surat_keluar VALUES (64, '0067/b/BAM/KET/PP/X/2026', '2026-10-30', 'UPT Gandul', 'SURAT KETERANGAN SELESAI 0106.SPKPJ/DAN.01.03/F32060000/2026', NULL, 18);
INSERT INTO surat_keluar VALUES (65, '0068/b/BAM/KET/PP/XI/2026', '2026-11-09', 'UPT Durikosambi', 'KETERANGAN SELESAI  123.SPK/DAN.01.02/F32020000/2026', NULL, 18);
INSERT INTO surat_keluar VALUES (66, '052/BAM-SPP/XI/2026', '2026-11-09', 'UPT Bandung', 'ANTI JARING', NULL, 5);
INSERT INTO surat_keluar VALUES (67, '053/BAM-SPP/XI/2026', '2026-11-09', 'UP2B Jawa Timur', 'Permohonan Bayar 0969/DAN.01.01/F31050000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (68, '054/BAM-SPP/XI/2026', '2026-11-09', 'UPT Pulogadung', 'PERBAIKAN KERUSAKAN POMPA DAN SALURAN AIR BERSIH KANTOR UPT PULOGADUNG', NULL, 5);
INSERT INTO surat_keluar VALUES (69, '074/BAM-SPH/XI/2026', '2026-11-11', 'UPT Gandul', 'Penawaran Harga INSPEKSI KEANDALAN TRANSMISI UPT GANDUL BULAN DESEMBER 2026', NULL, 1);
INSERT INTO surat_keluar VALUES (70, '0043/BAM/PN/REK/XI/2026', '2026-11-11', 'UPT Gandul', 'Pernyataan Rekening INSPEKSI KEANDALAN TRANSMISI UPT GANDUL BULAN DESEMBER 2026', NULL, 16);
INSERT INTO surat_keluar VALUES (71, '0048/OPS/BAM/PN/X/2026', '2026-10-27', 'UP2B Jawa Timur', 'Pernyataan Selesai Masa Pemeliharaan 0022.SPK/DAN.01.03/F31050000/2026 ', NULL, 9);
INSERT INTO surat_keluar VALUES (72, '055/BAM-SPP/XI/2026', '2026-11-10', 'UPT Durikosambi', 'SISTEM MONITORING VISUAL GI WIL UPT DURI KOSAMBI', NULL, 5);
INSERT INTO surat_keluar VALUES (73, '0044/BAM/PN/REK/XI/2026', '2026-11-13', 'UPT Durikosambi', 'Pernyataan Rekening PEMASANGAN SISTEM MONITORING VISUAL ASET GISTET DURIKOSAMBI', NULL, 16);
INSERT INTO surat_keluar VALUES (74, '0069/b/BAM/KET/PP/XI/2026', '2026-11-13', 'UPT Gandul', 'SURAT KETERANGAN SELESAI 0025.SPKPB/DAN.01.01/F32060000/2026', NULL, 18);
INSERT INTO surat_keluar VALUES (75, '075/BAM-SPH/XI/2026', '2026-11-16', 'UIP2B Jawa Madura Bali', 'SURAT PENAWARAN HARGA PEKERJAAN PEMELIHARAAN KANOPI PENGHUBUNG LOUNGE GEDUNG TU DAN LOUNGE GEDUNG OPERASI SISTEM PT PLN (PERSERO) UIP2B JAMALI', NULL, 1);
INSERT INTO surat_keluar VALUES (76, '0060/b/BAM/KET/REK/XI/2026', '2026-11-16', 'UIP2B Jawa Madura Bali', 'SURAT KETERANGAN REKENING PEKERJAAN PEMELIHARAAN KANOPI PENGHUBUNG LOUNGE GEDUNG TU DAN LOUNGE GEDUNG OPERASI SISTEM PT PLN (PERSERO) UIP2B JAMALI', NULL, 17);
INSERT INTO surat_keluar VALUES (77, '056/BAM-SPP/XI/2026', '2026-11-13', 'UP2B Jawa Timur', 'Permohonan Bayar 0022.SPK/DAN.01.03/F31050000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (78, '0061/b/BAM/KET/REK/XI/2026', '2026-11-13', 'UP2B Jawa Timur', 'Surat Keterangan Rekening 0022.SPK/DAN.01.03/F31050000/2026', NULL, 17);
INSERT INTO surat_keluar VALUES (79, '049/BAM/PN/GR/XI/2026', '2026-11-13', 'UP2B Jawa Timur', 'PERNYATAAN GARANSI BARANG 0022.SPK/DAN.01.03/F31050000/2026', NULL, 20);
INSERT INTO surat_keluar VALUES (80, '057/BAM-SPP/XI/2026', '2026-11-16', 'UPT Gandul', 'Permohonan Bayar 0106.SPKPJ/DAN.01.03/F32060000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (81, '0048/BAM/PER/PP/XI/2026', '2026-11-16', 'UIP2B Jawa Madura Bali', 'Permohonan Pemeriksaan 4416/DAN.01.03/F31000000/2026 ', NULL, 13);
INSERT INTO surat_keluar VALUES (82, '0070/b/BAM/KET/PP/XI/2026', '2026-11-16', 'UIP2B Jawa Madura Bali', 'Keterangan Selesai PEkerjaan 4416/DAN.01.03/F31000000/2026 ', NULL, 18);
INSERT INTO surat_keluar VALUES (83, '0071/b/BAM/KET/PP/XI/2026', '2026-11-12', 'UPT Cawang', 'Keterangan Selesai 0181.SPK/DAN.01.03/F32040000/2026', NULL, 18);
INSERT INTO surat_keluar VALUES (84, '0049/BAM/PER/PP/XI/2026', '2026-11-16', 'UP2B Jawa Barat', 'Permohonan Pemeriksaan 0026.SPK/DAN.01.03/F31030000/2026', NULL, 13);
INSERT INTO surat_keluar VALUES (85, '076/BAM-SPH/XI/2026', '2026-11-18', 'UP2B DKI Jakarta dan Banten', 'Penawaran Harga Pemeliharaan Lantai 1 Gedung OBVITNAS PLN UP2B DKI JAKARTA & BANTEN', NULL, 1);
INSERT INTO surat_keluar VALUES (86, '0062/b/BAM/KET/REK/XI/2026', '2026-11-18', 'UP2B DKI Jakarta dan Banten', 'Surat Keterangan Bank Pemeliharaan Lantai 1 Gedung OBVITNAS PLN UP2B DKI JAKARTA & BANTEN', NULL, 17);
INSERT INTO surat_keluar VALUES (87, '0043/BAM/PER/UM/X/2026', '2026-10-16', 'UPT Gandul', 'Surat Permohonan Amandemen', NULL, 3);
INSERT INTO surat_keluar VALUES (88, '058/BAM-SPP/XI/2026', '2026-11-18', 'UPT Cawang', 'Permohonan Pembayaran 0181.SPK/DAN.01.03/F32040000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (89, '0049/OPS/BAM/PN/XI/2026', '2026-11-18', 'UP2B Jawa Timur', 'PERNYATAAN KOMITMEN PENYELESAIAN PEKERJAAN 0013.SPK/DAN.01.03/F31050000/2026', NULL, 9);
INSERT INTO surat_keluar VALUES (90, '059/BAM-SPP/XI/2026', '2026-11-18', 'UIP2B Jawa Madura Bali', 'Permohonan Pembayaran 4416/DAN.01.03/F31000000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (91, '055/BAM/KET/UM/XI/2026', '2026-11-19', 'UIP2B Jawa Madura Bali', 'SURAT KETERANGAN PENGAWAS PEKERJAAN 0054.SPK/DAN.01.03/F31000000/2026', NULL, 19);
INSERT INTO surat_keluar VALUES (92, '0058/BAM/MUM/XI/2026', '2026-11-19', 'UIP2B Jawa Madura Bali', 'SURAT KETERANGAN DAFTAR PEKERJA 0054.SPK/DAN.01.03/F31000000/2026', NULL, 12);
INSERT INTO surat_keluar VALUES (93, '060/BAM-SPP/XI/2026', '2026-11-17', 'UPT Gandul', 'Permohonan Bayar 0025.SPKPB/DAN.01.01/F32060000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (94, '050/BAM/PN/GR/XI/2026', '2026-11-13', 'UPT Gandul', 'Pernyataan Garansi Barang 0025.SPKPB/DAN.01.01/F32060000/2026', NULL, 20);
INSERT INTO surat_keluar VALUES (95, '0050/OPS/BAM/PN/XI/2026', '2026-11-13', 'UPT Gandul', 'SURAT PERNYATAAN JAMINAN BARANG BARU 100% DAN ASLI 0025.SPKPB/DAN.01.01/F32060000/2026 ', NULL, 9);
INSERT INTO surat_keluar VALUES (96, '056/BAM/KET/UM/XI/2026', '2026-11-13', 'UPT Gandul', 'Keterangan Asal Barang 0025.SPKPB/DAN.01.01/F32060000/2026', NULL, 19);
INSERT INTO surat_keluar VALUES (97, '0050/BAM/PER/PP/XI/2026', '2026-11-13', 'UPT Gandul', 'Permohonan Pemeriksaan 0025.SPKPB/DAN.01.01/F32060000/2026 ', NULL, 13);
INSERT INTO surat_keluar VALUES (98, '0044/BAM/PER/UM/XI/2026', '2026-11-10', 'UPT Gandul', 'Informasi Pengiriman 0025.SPKPB/DAN.01.01/F32060000/2026 ', NULL, 3);
INSERT INTO surat_keluar VALUES (99, '061/BAM-SPP/XI/2026', '2026-11-20', 'UP2B Jawa Timur', 'Permohonan Bayar 0022.SPK/DAN.01.03/F31050000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (100, '0063/b/BAM/KET/REK/XI/2026', '2026-11-20', 'UP2B Jawa Timur', 'Surat Keterangan Rekening 0022.SPK/DAN.01.03/F31050000/2026', NULL, 17);
INSERT INTO surat_keluar VALUES (101, '0051/OPS/BAM/PN/XI/2026', '2026-11-23', 'UIP2B Jawa Madura Bali', 'Pernyataan Selesai Masa Pemeliharaan 0013.SPK/DAN.01.03/F31000000/2026', NULL, 9);
INSERT INTO surat_keluar VALUES (102, '0052/OPS/BAM/PN/XI/2026', '2026-11-16', 'UP2B Jawa Tengah dan DIY', 'Pernyataan Selesai Masa Pemeliharaan 0017.SPK/DAN.01.03/F31040000/2026', NULL, 9);
INSERT INTO surat_keluar VALUES (104, '0064/b/BAM/KET/REK/XI/2026', '2026-11-20', 'UP2B Jawa Tengah dan DIY', 'Surat Keterangan Bank 0017.SPK/DAN.01.03/F31040000/2026', NULL, 17);
INSERT INTO surat_keluar VALUES (105, '0051/BAM/PER/PP/XI/2026', '2026-11-23', 'UP2B Jawa Timur', 'Permohonan Pemeriksaan 0013.SPK/DAN.01.03/F31050000/2026 ', NULL, 13);
INSERT INTO surat_keluar VALUES (106, '077/BAM-SPH/XI/2026', '2026-11-25', 'UIP2B Jawa Madura Bali', 'Penawaran Harga PEKERJAAN PEMELIHARAAN EKSTERIOR GEDUNG TU PT PLN (PERSERO) UIP2B JAMALI', NULL, 1);
INSERT INTO surat_keluar VALUES (107, '0065/b/BAM/KET/REK/XI/2026', '2026-11-25', 'UIP2B Jawa Madura Bali', 'Surat Keterangan Bank PEKERJAAN PEMELIHARAAN EKSTERIOR GEDUNG TU PT PLN (PERSERO) UIP2B JAMALI', NULL, 17);
INSERT INTO surat_keluar VALUES (108, '0052/BAM/PER/PP/XI/2026', '2026-11-23', 'UP2B DKI Jakarta dan Banten', 'Permohonan Pemeriksaan 0034.SPK/DAN.01.0-3/F31020000/2026', NULL, 13);
INSERT INTO surat_keluar VALUES (110, '078/BAM-SPH/XI/2026', '2026-11-30', 'UPT Cawang', 'Penawaran Harga Pengadaan Material untuk Penggantian CT 150 kV Bay Trafo 3 GI 150 kV Jatirangon', NULL, 1);
INSERT INTO surat_keluar VALUES (111, '0045/BAM/PN/REK/XI/2026', '2026-11-30', 'UPT Cawang', 'PERNYATAAN REKENING Pengadaan Material untuk Penggantian CT 150 kV Bay Trafo 3 GI 150 kV Jatirangon', NULL, 16);
INSERT INTO surat_keluar VALUES (114, '0066/b/BAM/KET/REK/XI/2026', '2026-11-17', 'UPT Karawang', 'Surat Keterangan Bank PERBAIKAN JALAN AKSES MASUK KANTOR UPT KARAWANG', NULL, 17);
INSERT INTO surat_keluar VALUES (109, '063/BAM-SPP/XI/2026', '2026-11-25', 'UIP2B Jawa Madura Bali', 'BATAL Permohonan Pembayaran 5% 0013.SPK/DAN.01.03/F31000000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (103, '062/BAM-SPP/XI/2026', '2026-11-20', 'UP2B Jawa Tengah dan DIY', 'Permohonan Bayar 95% 0017.SPK/DAN.01.03/F31040000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (112, '064/BAM-SPP/XI/2026', '2026-11-26', 'UP2B Jawa Barat', 'BATAL Permohonan Pembayaran 0026.SPK/DAN.01.03/F31030000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (115, '065/BAM-SPP/XII/2026', '2026-12-01', 'UIP2B Jawa Madura Bali', 'Permohonan Pembayaran 5% 0013.SPK/DAN.01.03/F31000000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (116, '066/BAM-SPP/XII/2026', '2026-12-01', 'UP2B Jawa Tengah dan DIY', 'Permohonan Bayar 5% 0017.SPK/DAN.01.03/F31040000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (117, '0067/b/BAM/KET/REK/XII/2026', '2026-12-01', 'UP2B Jawa Tengah dan DIY', 'Surat Keterangan Bank 0017.SPK/DAN.01.03/F31040000/2026', NULL, 17);
INSERT INTO surat_keluar VALUES (118, '079/BAM-SPH/XI/2026', '2026-11-17', 'UPT Karawang', 'Penawaran Harga PERBAIKAN JALAN AKSES MASUK KANTOR UPT KARAWANG', NULL, 1);
INSERT INTO surat_keluar VALUES (119, '0045/BAM/PER/UM/XI/2026', '2026-11-30', 'UP2B Jawa Timur', 'Surat Permohonan Ijin Jalur Padam 0013.SPK/DAN.01.03/F31050000/2026', NULL, 3);
INSERT INTO surat_keluar VALUES (121, '0054/BAM/PER/PP/XII/2026', '2026-12-03', 'UPT Durikosambi', 'Permohonan Pemeriksaan 231.SPK/DAN.01.03/F32020000/2026', NULL, 13);
INSERT INTO surat_keluar VALUES (123, '0047/BAM/PER/UM/XI/2026', '2026-11-30', 'UP2B Jawa Tengah dan DIY', 'Surat Permohonan Amandemen 0027.SPK/DAN.01.02/F31040000/2026 ', NULL, 3);
INSERT INTO surat_keluar VALUES (124, '072/b/BAM/KET/PP/XII/2026', '2026-12-04', 'UPT Gandul', 'Keterangan Selesai Pekerjaan 0161.SPKPJ/DAN.01.03/F32060000/2026 ', NULL, 18);
INSERT INTO surat_keluar VALUES (125, '067/BAM-SPP/XII/2026', '2026-12-04', 'UP2B Jawa Barat', 'Permohonan Pembayaran 0026.SPK/DAN.01.03/F31030000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (126, '052/BAM/PN/GR/XII/2026', '2026-12-04', 'UP2B Jawa Tengah dan DIY', 'Pernyataan Garansi Barang 0026.SPK/DAN.01.03/F31030000/2026', NULL, 20);
INSERT INTO surat_keluar VALUES (113, '051/BAM/PN/GR/XI/2026', '2026-11-26', 'UP2B Jawa Barat', 'BATAL Pernyataan Garansi Barang 0026.SPK/DAN.01.03/F31030000/2026', NULL, 20);
INSERT INTO surat_keluar VALUES (127, '068/BAM-SPP/XII/2026', '2026-12-04', 'UP2B Jawa Timur', 'Permohonan Pembayaran 0013.SPK/DAN.01.03/F31050000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (128, '0068/b/BAM/KET/REK/XII/2026', '2026-12-04', 'UP2B Jawa Timur', 'Surat Keterangan Rekening 0013.SPK/DAN.01.03/F31050000/2026', NULL, 17);
INSERT INTO surat_keluar VALUES (129, '053/BAM/PN/GR/XII/2026', '2026-12-04', 'UP2B Jawa Timur', 'PERNYATAAN GARANSI BARANG 0013.SPK/DAN.01.03/F31050000/2026', NULL, 20);
INSERT INTO surat_keluar VALUES (130, '069/BAM-SPP/XII/2026', '2026-12-03', 'UP2B DKI Jakarta dan Banten', 'Permohonan Pembayaran 0034.SPK/DAN.01.03/F31020000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (131, '070/BAM-SPP/XII/2026', '2026-12-04', 'UPT Durikosambi', 'Permohonan Pembayaran 231.SPK/DAN.01.03/F32020000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (132, '0053/OPS/BAM/PN/XII/2026', '2026-12-04', 'UPT Durikosambi', 'Surat Pernyataan Pemeliharaan 231.SPK/DAN.01.03/F32020000/2026', NULL, 9);
INSERT INTO surat_keluar VALUES (133, '054/BAM/PN/GR/XII/2026', '2026-12-03', 'UP2B DKI Jakarta dan Banten', 'PERNYATAAN GARANSI BARANG 0034.SPK/DAN.01.03/F31020000/2026', NULL, 20);
INSERT INTO surat_keluar VALUES (135, '073/b/BAM/KET/PP/XII/2026', '2026-12-07', 'UPT Pulogadung', 'Surat Keterangan Selesai PEkerjaan 0199.SPK/DAN.01.03/R/F32010000/2026 ', NULL, 18);
INSERT INTO surat_keluar VALUES (136, '074/b/BAM/KET/PP/XII/2026', '2026-12-07', 'UIP2B Jawa Madura Bali', 'Surat Keterangan Selesai Pekerjaan 054.SPK/DAN.01.03/F31000000/2026 ', NULL, 18);
INSERT INTO surat_keluar VALUES (137, '055/BAM/PER/PP/XII/2026', '2026-12-07', 'UIP2B Jawa Madura Bali', 'Permohonan Pemeriksaan 054.SPK/DAN.01.03/F31000000/2026 ', NULL, 13);
INSERT INTO surat_keluar VALUES (138, '071/BAM-SPP/XII/2026', '2026-12-08', 'UPT Pulogadung', 'Permohonan Pembayaran 0199.SPK/DAN.01.03/R/F32010000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (139, '056/BAM/PER/PP/XII/2026', '2026-12-07', 'UIP2B Jawa Madura Bali', 'Permohonan Pemeriksaan 0037.SPK/DAN.01.03/F31000000/2026', NULL, 13);
INSERT INTO surat_keluar VALUES (140, '075/b/BAM/KET/PP/XII/2026', '2026-12-07', 'UIP2B Jawa Madura Bali', 'Surat Keterangan Selesai Pekerjaan 0037.SPK/DAN.01.03/F31000000/2026', NULL, 18);
INSERT INTO surat_keluar VALUES (134, '0054/OPS/BAM/PN/XII/2026', '2026-12-08', 'UP2B DKI Jakarta dan Banten', 'Pernyataan Selesai Masa Pemeliharaan 0034.SPK/DAN.01.03/F31020000/2026', NULL, 9);
INSERT INTO surat_keluar VALUES (142, '073/BAM-SPP/XII/2026', '2026-12-09', 'UIP2B Jawa Madura Bali', 'Permohonan Pembayaran 0037.SPK/DAN.01.03/F31000000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (143, '055/BAM/PN/GR/XII/2026', '2026-12-09', 'UIP2B Jawa Madura Bali', 'PERNYATAAN GARANSI BARANG 0037.SPK/DAN.01.03/F31000000/2026 ', NULL, 20);
INSERT INTO surat_keluar VALUES (144, '074/BAM-SPP/XII/2026', '2026-12-09', 'UPT Cawang', 'Permohonan Pembayaran 0203.SPK/DAN.01.01/F32040000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (141, '072/BAM-SPP/XII/2026', '2026-12-09', 'UPT Gandul', 'Permohonan bayar 0161.SPKPJ/DAN.01.03/F32060000/2026 ', NULL, 5);
INSERT INTO surat_keluar VALUES (145, '076/b/BAM/KET/PP/XII/2026', '2026-12-08', 'UPT Cawang', 'Surat Keterangan Selesai Pekerjaan 0203.SPK/DAN.01.01/F32040000/2026', NULL, 18);
INSERT INTO surat_keluar VALUES (120, '0053/BAM/PER/PP/XI/2026', '2026-11-30', 'UP2B Jawa Tengah dan DIY', 'BATAL Permohonan Pemeriksaan 0027.SPK/DAN.01.02/F31040000/2026', NULL, 13);
INSERT INTO surat_keluar VALUES (146, '057/BAM/PER/PP/XII/2026', '2026-12-09', 'UP2B Jawa Tengah dan DIY', 'Permohonan Pemeriksaan 0027.SPK/DAN.01.02/F31040000/2026', NULL, 13);
INSERT INTO surat_keluar VALUES (147, '075/BAM-SPP/XII/2026', '2026-12-11', 'UIP2B Jawa Madura Bali', 'Permohonan Pembayaran 054.SPK/DAN.01.03/F31000000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (148, '056/BAM/PN/GR/XII/2026', '2026-12-11', 'UIP2B Jawa Madura Bali', 'PERNYATAAN GARANSI BARANG 054.SPK/DAN.01.03/F31000000/2026 ', NULL, 20);
INSERT INTO surat_keluar VALUES (149, '076/BAM-SPP/XII/2026', '2026-12-11', 'UP2B DKI Jakarta dan Banten', 'Permohonan Pembayaran 0034.SPK/DAN.01.03/F31020000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (150, '0048/BAM/PER/UM/XII/2026', '2026-12-14', 'UIP2B Jawa Madura Bali', 'Surat Permohonan Kerja Tambah 0062.SPK/DAN.01.03/F31000000/2026', NULL, 3);
INSERT INTO surat_keluar VALUES (151, '077/BAM-SPP/XII/2026', '2026-12-15', 'UP2B Jawa Tengah dan DIY', 'Permohonan Bayar 0027.SPK/DAN.01.02/F31040000/2026', NULL, 5);
INSERT INTO surat_keluar VALUES (152, '0069/b/BAM/KET/REK/XII/2026', '2026-12-15', 'UP2B Jawa Tengah dan DIY', 'Surat Keterangan Rekening 0027.SPK/DAN.01.02/F31040000/2026 ', NULL, 17);
INSERT INTO surat_keluar VALUES (153, '0049/BAM/PER/UM/XII/2026', '2026-12-17', 'KADIN JAKARTA', 'Surat Permohonan Perpanjangan Sertifikat', NULL, 3);
INSERT INTO surat_keluar VALUES (154, '080/BAM-SPH/XII/2026', '2026-12-21', 'UPT Cawang', 'Penawaran Harga Penyediaan Material untuk Pekerjaan Pemeliharaan Rutin Shutdown Measurement & Testing Transformator di ULTG Mampang Tahun 2027', NULL, 1);
INSERT INTO surat_keluar VALUES (155, '0046/BAM/PN/REK/XII/2026', '2026-12-21', 'UPT Cawang', 'Pernyataan Rekening Penyediaan Material untuk Pekerjaan Pemeliharaan Rutin Shutdown Measurement & Testing Transformator di ULTG Mampang Tahun 2027', NULL, 16);
INSERT INTO surat_keluar VALUES (156, '081/BAM-SPH/XII/2026', '2026-12-21', 'UPT Gandul', 'Penawaran Harga PENYEDIAAN KEBUTUHAN BULANAN UNTUK OPERASIONAL GARDU INDUK DI WILAYAH KERJA ULTG TANGSEL PERIODE JANUARI - JUNI TAHUN 2027', NULL, 1);
INSERT INTO surat_keluar VALUES (157, '0047/BAM/PN/REK/XII/2026', '2026-12-21', 'UPT Gandul', 'PENYEDIAAN KEBUTUHAN BULANAN UNTUK OPERASIONAL GARDU INDUK DI WILAYAH KERJA ULTG TANGSEL PERIODE JANUARI - JUNI TAHUN 2027', NULL, 16);
INSERT INTO surat_keluar VALUES (158, '0055/OPS/BAM/PN/XII/2026', '2026-12-16', 'UP2B Jawa Barat', 'Masa Pemeliharaan 0026.SPK/DAN.01.03/F31030000/2026 ', NULL, 9);


--
-- Data for Name: tujuan_surat; Type: TABLE DATA; Schema: app2; Owner: postgres
--

INSERT INTO tujuan_surat VALUES (1, 'UP2B Jawa Barat', NULL);
INSERT INTO tujuan_surat VALUES (2, 'UP2B DKI Jakarta dan Banten', NULL);
INSERT INTO tujuan_surat VALUES (3, 'UP2B Jawa Tengah dan DIY', NULL);
INSERT INTO tujuan_surat VALUES (4, 'UP2B Jawa Timur', NULL);
INSERT INTO tujuan_surat VALUES (5, 'UP2B BALI', NULL);
INSERT INTO tujuan_surat VALUES (6, 'UPT Cawang', NULL);
INSERT INTO tujuan_surat VALUES (7, 'UPT Durikosambi', NULL);
INSERT INTO tujuan_surat VALUES (8, 'UPT Pulogadung', NULL);
INSERT INTO tujuan_surat VALUES (9, 'UPT Gandul', NULL);
INSERT INTO tujuan_surat VALUES (10, 'UIP2B Jawa Madura Bali', NULL);
INSERT INTO tujuan_surat VALUES (11, 'UIT JBB', NULL);
INSERT INTO tujuan_surat VALUES (12, 'UIT JBT', NULL);
INSERT INTO tujuan_surat VALUES (13, 'UPT Bandung', NULL);
INSERT INTO tujuan_surat VALUES (14, 'KPP PRATAMA JAKARTA MATRAMAN', 'Kantor Pajak');
INSERT INTO tujuan_surat VALUES (15, 'UPT Karawang', NULL);
INSERT INTO tujuan_surat VALUES (16, 'KADIN JAKARTA', NULL);


--
-- Name: disposisi_id_disposisi_seq; Type: SEQUENCE SET; Schema: app2; Owner: postgres
--

SELECT pg_catalog.setval('disposisi_id_disposisi_seq', 3, true);


--
-- Name: jabatan_id_jabatan_seq; Type: SEQUENCE SET; Schema: app2; Owner: postgres
--

SELECT pg_catalog.setval('jabatan_id_jabatan_seq', 4, true);


--
-- Name: kategori_surat_keluar_id_kategori_seq; Type: SEQUENCE SET; Schema: app2; Owner: postgres
--

SELECT pg_catalog.setval('kategori_surat_keluar_id_kategori_seq', 20, true);


--
-- Name: pegawai_id_pegawai_seq; Type: SEQUENCE SET; Schema: app2; Owner: postgres
--

SELECT pg_catalog.setval('pegawai_id_pegawai_seq', 4, true);


--
-- Name: pegawai_nik_seq; Type: SEQUENCE SET; Schema: app2; Owner: postgres
--

SELECT pg_catalog.setval('pegawai_nik_seq', 1, false);


--
-- Name: surat_keluar_id_surat_seq; Type: SEQUENCE SET; Schema: app2; Owner: postgres
--

SELECT pg_catalog.setval('surat_keluar_id_surat_seq', 158, true);


--
-- Name: surat_masuk_id_surat_seq; Type: SEQUENCE SET; Schema: app2; Owner: postgres
--

SELECT pg_catalog.setval('surat_masuk_id_surat_seq', 5, true);


--
-- Name: tujuan_surat_id_tujuan_seq; Type: SEQUENCE SET; Schema: app2; Owner: postgres
--

SELECT pg_catalog.setval('tujuan_surat_id_tujuan_seq', 16, true);


--
-- PostgreSQL database dump complete
--



-- ============================================================================
-- SEED DATA SINTETIS: IAMIS (Kelompok 9)
-- Jalankan setelah schema.sql
-- DBMS: PostgreSQL 16+
-- ============================================================================
BEGIN;

-- USERS (password_hash adalah placeholder hash bcrypt untuk demo implementasi)
INSERT INTO users (user_id, username, email, password_hash, role, is_active) VALUES
(1, 'admin_akademik', 'admin.akademik@unhas.ac.id', '$2b$10$/KiIVl.etE86LLoCh5AeAuFmwKUGijlmh9pk2ZrZUGyKoSb2SIeqW', 'admin', TRUE),
(2, 'dosen_hendra',   'hendra.wijaya@unhas.ac.id',   '$2b$10$ehdukmUpRzVf60OJYZq3Eei2RrPs1Hz5cEeFu3WTPN12H3O5NA4ja', 'dosen', TRUE),
(3, 'dosen_siti',     'siti.aminah@unhas.ac.id',     '$2b$10$ehdukmUpRzVf60OJYZq3Eei2RrPs1Hz5cEeFu3WTPN12H3O5NA4ja', 'dosen', TRUE),
(4, 'mhs_andi',       'andi.pratama@student.unhas.ac.id', '$2b$10$hy9wngiVoLFA2h0Y4sRekeaWJlGODFrmEYpPgDCclXLZpdPET7FJi', 'mahasiswa', TRUE),
(5, 'mhs_nadia',      'nadia.putri@student.unhas.ac.id',  '$2b$10$hy9wngiVoLFA2h0Y4sRekeaWJlGODFrmEYpPgDCclXLZpdPET7FJi', 'mahasiswa', TRUE),
(6, 'mhs_reza',       'reza.saputra@student.unhas.ac.id', '$2b$10$hy9wngiVoLFA2h0Y4sRekeaWJlGODFrmEYpPgDCclXLZpdPET7FJi', 'mahasiswa', TRUE),
(7, 'mhs_bima',       'bima.aktif@student.unhas.ac.id',   '$2b$10$hy9wngiVoLFA2h0Y4sRekeaWJlGODFrmEYpPgDCclXLZpdPET7FJi', 'mahasiswa', TRUE);

-- PROGRAM STUDI
INSERT INTO program_studi (prodi_id, kode_prodi, nama_prodi, jenjang, fakultas) VALUES
(1, 'H07', 'Sistem Informasi', 'S1', 'Matematika dan Ilmu Pengetahuan Alam'),
(2, 'D12', 'Teknik Informatika', 'S1', 'Teknik');

-- TAHUN AKADEMIK
INSERT INTO tahun_akademik (tahun_akademik_id, kode_semester, nama_semester, is_aktif, tanggal_mulai, tanggal_selesai) VALUES
(1, '20252', 'Genap 2025/2026', FALSE, '2026-02-02', '2026-06-26'),
(2, '20261', 'Ganjil 2026/2027', TRUE,  '2026-08-17', '2026-12-22');

-- DOSEN
INSERT INTO dosen (dosen_id, user_id, prodi_id, nidn, nama_lengkap, gelar_depan, gelar_belakang, bidang_keahlian, no_telepon) VALUES
(1, 2, 1, '0014088203', 'Hendra Wijaya', 'Dr. Ir.', 'M.Kom.', 'Rekayasa Perangkat Lunak & Arsitektur Enterprise', '081241009911'),
(2, 3, 1, '0022058801', 'Siti Aminah',   '',        'S.Kom., M.T.', 'Basis Data Terdistribusi & Data Engineering', '081355201188');

-- MAHASISWA
INSERT INTO mahasiswa (mahasiswa_id, user_id, prodi_id, dosen_wali_id, nim, nama_lengkap, angkatan, status_mahasiswa) VALUES
(1, 4, 1, 1, 'H071241012', 'Andi Pratama', 2024, 'aktif'),
(2, 5, 1, 1, 'H071241045', 'Nadia Putri',  2024, 'aktif'),
(3, 6, 1, 2, 'H071231088', 'Reza Saputra', 2023, 'aktif'),
(4, 7, 1, 2, 'H071241099', 'Bima Aditya',  2024, 'cuti'); -- untuk uji validasi status nonaktif

-- MATA KULIAH
INSERT INTO mata_kuliah (mk_id, prodi_id, kode_mk, nama_mk, sks, semester_paket, jenis_mk) VALUES
(1, 1, '24H071301', 'Rekayasa Perangkat Lunak',                 3, 5, 'wajib'),
(2, 1, '24H071302', 'Basis Data Lanjut',                         3, 5, 'wajib'),
(3, 1, '24H071303', 'Analisis & Perancangan Sistem Informasi',   4, 5, 'wajib'),
(4, 1, '24H071304', 'Pemrograman Web Terintegrasi',              3, 5, 'wajib'),
(5, 1, '24H071305', 'Kecerdasan Buatan & Pembelajaran Mesin',    3, 5, 'pilihan'),
(6, 1, '24H071306', 'Tata Kelola Teknologi Informasi',           3, 5, 'pilihan'),
(7, 2, '24D121301', 'Jaringan Komputer & Keamanan Siber',        3, 5, 'wajib'),
(8, 1, '24H071201', 'Basis Data',                                3, 3, 'wajib'),
(9, 1, '24H071202', 'Pemrograman Web Dasar',                     3, 3, 'wajib'),
(10,1, '24H071101', 'Algoritma & Pemrograman',                   3, 1, 'wajib');

-- PRASYARAT MK
INSERT INTO mata_kuliah_prasyarat (mk_id, mk_prasyarat_id) VALUES
(2, 8),   -- Basis Data Lanjut butuh Basis Data
(4, 9),   -- Pemrograman Web Terintegrasi butuh Pemrograman Web Dasar
(5, 10);  -- Kecerdasan Buatan butuh Algoritma & Pemrograman

-- KELAS (semester aktif 20261)
INSERT INTO kelas (kelas_id, mk_id, dosen_id, tahun_akademik_id, nama_kelas, kuota) VALUES
(1, 1, 1, 2, 'Kelas A', 40),
(2, 1, 1, 2, 'Kelas B', 35),
(3, 2, 2, 2, 'Kelas A', 40),
(4, 3, 1, 2, 'Kelas A', 35),
(5, 4, 2, 2, 'Kelas A', 30),
(6, 5, 2, 2, 'Kelas A', 25),
(7, 6, 1, 2, 'Kelas A', 30),
(8, 2, 2, 2, 'Kelas B', 1); -- kelas kecil untuk uji kuota penuh

-- JADWAL KULIAH (valid, tidak bentrok)
INSERT INTO jadwal_kuliah (jadwal_id, kelas_id, hari, jam_mulai, jam_selesai, ruangan) VALUES
(1, 1, 'Senin',  '08:00', '10:30', 'LAB-SI-01'),
(2, 2, 'Rabu',   '13:30', '16:00', 'LAB-SI-01'),
(3, 3, 'Selasa', '09:00', '11:30', 'LAB-DB-02'),
(4, 4, 'Kamis',  '08:00', '11:20', 'R-TEORI-301'),
(5, 5, 'Rabu',   '08:00', '10:30', 'LAB-WEB-01'),
(6, 6, 'Jumat',  '09:00', '11:30', 'R-TEORI-204'),
(7, 7, 'Selasa', '13:00', '15:30', 'R-TEORI-302'),
(8, 8, 'Kamis',  '13:00', '15:30', 'LAB-DB-02');

-- KRS
INSERT INTO krs (krs_id, mahasiswa_id, tahun_akademik_id, status_krs, total_sks, catatan_pa, tanggal_pengajuan, tanggal_persetujuan) VALUES
(1, 1, 2, 'disetujui', 13, 'Rencana studi sesuai. Pertahankan performa akademik.', '2026-08-15 09:30:00+08', '2026-08-18 14:20:00+08'),
(2, 2, 2, 'diajukan',  13, NULL, '2026-08-20 10:05:00+08', NULL),
(3, 3, 2, 'disetujui', 10, 'Disetujui sesuai paket semester.', '2026-08-16 08:10:00+08', '2026-08-19 08:30:00+08'),
(4, 4, 2, 'draft',      3, NULL, NULL, NULL),
(5, 1, 1, 'disetujui',  6, 'Semester lalu disetujui.', '2026-02-10 09:00:00+08', '2026-02-11 09:00:00+08'),
(6, 3, 1, 'ditolak',    6, 'MK prasyarat belum terpenuhi. Silakan revisi dan ajukan ulang.', '2026-02-09 10:00:00+08', NULL);

-- KRS DETAIL
INSERT INTO krs_detail (krs_detail_id, krs_id, kelas_id) VALUES
(1, 1, 1),  -- Andi: RPL A
(2, 1, 3),  -- Andi: Basis Data Lanjut A
(3, 1, 4),  -- Andi: APSI A
(4, 1, 5),  -- Andi: Web Terintegrasi A
(5, 2, 1),  -- Nadia: RPL A
(6, 2, 4),  -- Nadia: APSI A
(7, 2, 7),  -- Nadia: Tata Kelola TI A
(8, 3, 1),  -- Reza: RPL A
(9, 3, 3),  -- Reza: Basis Data Lanjut A
(10,3, 4),  -- Reza: APSI A
(11,4, 7),  -- Bima (cuti, draft): untuk demo blokir status nonaktif saat ajukan
(12,5, 3),  -- Andi semester lalu: Basis Data Lanjut (untuk riwayat)
(13,5, 5),  -- Andi semester lalu: Web Terintegrasi (riwayat)
(14,2, 8),  -- Nadia: Kelas B Basis Data Lanjut (kuota 1) => DEMO KELAS PENUH
(15,6, 3),  -- Reza semester lalu (ditolak): Basis Data Lanjut
(16,6, 5);  -- Reza semester lalu (ditolak): Web Terintegrasi

-- PRESENSI (contoh pertemuan)
INSERT INTO presensi (presensi_id, krs_detail_id, pertemuan_ke, tanggal_pertemuan, status_kehadiran, keterangan) VALUES
(1, 1, 1, '2026-08-24', 'hadir', NULL),
(2, 1, 2, '2026-08-31', 'hadir', NULL),
(3, 1, 3, '2026-09-07', 'izin',  'Delegasi lomba'),
(4, 8, 1, '2026-08-24', 'hadir', NULL),
(5, 8, 2, '2026-08-31', 'hadir', NULL),
(6, 8, 3, '2026-09-07', 'hadir', NULL),
(7, 2, 1, '2026-08-25', 'hadir', NULL),
(8, 2, 2, '2026-09-01', 'sakit', NULL),
(9, 3, 1, '2026-08-27', 'hadir', NULL),
(10,3, 2, '2026-09-03', 'hadir', NULL);

-- NILAI (sebagian sudah dinilai; yang belum dinilai dibiarkan tanpa row)
INSERT INTO nilai (nilai_id, krs_detail_id, nilai_tugas, nilai_uts, nilai_uas, nilai_akhir, nilai_huruf, bobot) VALUES
(1, 1, 88.00, 85.00, 90.00, 87.90, 'A',  4.00),
(2, 2, 84.00, 80.00, 82.00, 82.00, 'A-', 3.75),
(3, 3, 90.00, 86.00, 88.00, 88.00, 'A',  4.00),
(4, 4, 82.00, 78.00, 84.00, 81.60, 'A-', 3.75),
(5, 8, 78.00, 75.00, 80.00, 77.90, 'B+', 3.50),
(6, 12, 80.00, 82.00, 84.00, 82.20, 'A-', 3.75), -- riwayat semester lalu (prasyarat terpenuhi)
(7, 13, 79.00, 80.00, 81.00, 80.10, 'A-', 3.75);

-- Sinkronisasi sequence (karena insert id manual)
SELECT setval('users_user_id_seq', (SELECT MAX(user_id) FROM users));
SELECT setval('program_studi_prodi_id_seq', (SELECT MAX(prodi_id) FROM program_studi));
SELECT setval('tahun_akademik_tahun_akademik_id_seq', (SELECT MAX(tahun_akademik_id) FROM tahun_akademik));
SELECT setval('dosen_dosen_id_seq', (SELECT MAX(dosen_id) FROM dosen));
SELECT setval('mahasiswa_mahasiswa_id_seq', (SELECT MAX(mahasiswa_id) FROM mahasiswa));
SELECT setval('mata_kuliah_mk_id_seq', (SELECT MAX(mk_id) FROM mata_kuliah));
SELECT setval('kelas_kelas_id_seq', (SELECT MAX(kelas_id) FROM kelas));
SELECT setval('jadwal_kuliah_jadwal_id_seq', (SELECT MAX(jadwal_id) FROM jadwal_kuliah));
SELECT setval('krs_krs_id_seq', (SELECT MAX(krs_id) FROM krs));
SELECT setval('krs_detail_krs_detail_id_seq', (SELECT MAX(krs_detail_id) FROM krs_detail));
SELECT setval('presensi_presensi_id_seq', (SELECT MAX(presensi_id) FROM presensi));
SELECT setval('nilai_nilai_id_seq', (SELECT MAX(nilai_id) FROM nilai));

COMMIT;

-- ============================================================================
-- SCHEMA BASIS DATA: Integrated Academic Management Information System (IAMIS)
-- Proyek Mata Kuliah Rekayasa Perangkat Lunak (RPL) 2026 - Kelompok 9
-- DBMS Target: PostgreSQL 16+
-- ============================================================================

-- Bersihkan tabel jika sudah ada (urutan terbalik dari ketergantungan foreign key)
DROP TABLE IF EXISTS nilai CASCADE;
DROP TABLE IF EXISTS presensi CASCADE;
DROP TABLE IF EXISTS krs_detail CASCADE;
DROP TABLE IF EXISTS krs CASCADE;
DROP TABLE IF EXISTS jadwal_kuliah CASCADE;
DROP TABLE IF EXISTS kelas CASCADE;
DROP TABLE IF EXISTS mata_kuliah_prasyarat CASCADE;
DROP TABLE IF EXISTS mata_kuliah CASCADE;
DROP TABLE IF EXISTS mahasiswa CASCADE;
DROP TABLE IF EXISTS dosen CASCADE;
DROP TABLE IF EXISTS tahun_akademik CASCADE;
DROP TABLE IF EXISTS program_studi CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================================
-- 1. TABEL AUTENTIKASI & PERAN PENGGUNA (RBAC: Admin, Dosen, Mahasiswa)
-- ============================================================================
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'dosen', 'mahasiswa')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 2. TABEL MASTER PROGRAM STUDI & TAHUN AKADEMIK
-- ============================================================================
CREATE TABLE program_studi (
    prodi_id SERIAL PRIMARY KEY,
    kode_prodi VARCHAR(20) NOT NULL UNIQUE,
    nama_prodi VARCHAR(100) NOT NULL,
    jenjang VARCHAR(10) NOT NULL CHECK (jenjang IN ('D3', 'D4', 'S1', 'S2', 'S3')),
    fakultas VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tahun_akademik (
    tahun_akademik_id SERIAL PRIMARY KEY,
    kode_semester VARCHAR(10) NOT NULL UNIQUE, -- Contoh: 20261 (Ganjil), 20262 (Genap)
    nama_semester VARCHAR(50) NOT NULL,        -- Contoh: Ganjil 2026/2027
    is_aktif BOOLEAN NOT NULL DEFAULT FALSE,
    tanggal_mulai DATE NOT NULL,
    tanggal_selesai DATE NOT NULL,
    CHECK (tanggal_selesai > tanggal_mulai)
);

-- ============================================================================
-- 3. TABEL MASTER DOSEN & MAHASISWA
-- ============================================================================
CREATE TABLE dosen (
    dosen_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE RESTRICT,
    prodi_id INT NOT NULL REFERENCES program_studi(prodi_id) ON DELETE RESTRICT,
    nidn VARCHAR(20) NOT NULL UNIQUE,
    nama_lengkap VARCHAR(120) NOT NULL,
    gelar_depan VARCHAR(30),
    gelar_belakang VARCHAR(50),
    bidang_keahlian VARCHAR(100),
    no_telepon VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE mahasiswa (
    mahasiswa_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE RESTRICT,
    prodi_id INT NOT NULL REFERENCES program_studi(prodi_id) ON DELETE RESTRICT,
    dosen_wali_id INT REFERENCES dosen(dosen_id) ON DELETE SET NULL,
    nim VARCHAR(20) NOT NULL UNIQUE,
    nama_lengkap VARCHAR(120) NOT NULL,
    angkatan INT NOT NULL CHECK (angkatan >= 2000 AND angkatan <= 2100),
    status_mahasiswa VARCHAR(20) NOT NULL DEFAULT 'aktif'
        CHECK (status_mahasiswa IN ('aktif', 'cuti', 'lulus', 'nonaktif')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 4. TABEL MASTER MATA KULIAH & PRASYARAT MK
-- ============================================================================
CREATE TABLE mata_kuliah (
    mk_id SERIAL PRIMARY KEY,
    prodi_id INT NOT NULL REFERENCES program_studi(prodi_id) ON DELETE RESTRICT,
    kode_mk VARCHAR(20) NOT NULL UNIQUE,
    nama_mk VARCHAR(120) NOT NULL,
    sks INT NOT NULL CHECK (sks BETWEEN 1 AND 6),
    semester_paket INT NOT NULL CHECK (semester_paket BETWEEN 1 AND 8),
    jenis_mk VARCHAR(20) NOT NULL DEFAULT 'wajib' CHECK (jenis_mk IN ('wajib', 'pilihan')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Relasi prasyarat: mk_id hanya dapat diambil jika mk_prasyarat_id sudah lulus
CREATE TABLE mata_kuliah_prasyarat (
    mk_id INT NOT NULL REFERENCES mata_kuliah(mk_id) ON DELETE CASCADE,
    mk_prasyarat_id INT NOT NULL REFERENCES mata_kuliah(mk_id) ON DELETE RESTRICT,
    PRIMARY KEY (mk_id, mk_prasyarat_id),
    CHECK (mk_id <> mk_prasyarat_id)
);

-- ============================================================================
-- 5. TABEL KELAS PERKULIAHAN & JADWAL
-- ============================================================================
CREATE TABLE kelas (
    kelas_id SERIAL PRIMARY KEY,
    mk_id INT NOT NULL REFERENCES mata_kuliah(mk_id) ON DELETE RESTRICT,
    dosen_id INT NOT NULL REFERENCES dosen(dosen_id) ON DELETE RESTRICT,
    tahun_akademik_id INT NOT NULL REFERENCES tahun_akademik(tahun_akademik_id) ON DELETE RESTRICT,
    nama_kelas VARCHAR(20) NOT NULL, -- Contoh: Kelas A, Kelas B
    kuota INT NOT NULL DEFAULT 40 CHECK (kuota > 0),
    UNIQUE (mk_id, tahun_akademik_id, nama_kelas)
);

CREATE TABLE jadwal_kuliah (
    jadwal_id SERIAL PRIMARY KEY,
    kelas_id INT NOT NULL REFERENCES kelas(kelas_id) ON DELETE CASCADE,
    hari VARCHAR(15) NOT NULL CHECK (hari IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')),
    jam_mulai TIME NOT NULL,
    jam_selesai TIME NOT NULL,
    ruangan VARCHAR(50) NOT NULL,
    CHECK (jam_selesai > jam_mulai)
);

-- ============================================================================
-- 6. TABEL TRANSAKSI KARTU RENCANA STUDI (KRS)
-- ============================================================================
CREATE TABLE krs (
    krs_id SERIAL PRIMARY KEY,
    mahasiswa_id INT NOT NULL REFERENCES mahasiswa(mahasiswa_id) ON DELETE RESTRICT,
    tahun_akademik_id INT NOT NULL REFERENCES tahun_akademik(tahun_akademik_id) ON DELETE RESTRICT,
    status_krs VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status_krs IN ('draft', 'diajukan', 'disetujui', 'ditolak')),
    total_sks INT NOT NULL DEFAULT 0 CHECK (total_sks BETWEEN 0 AND 24),
    catatan_pa TEXT,
    tanggal_pengajuan TIMESTAMP WITH TIME ZONE,
    tanggal_persetujuan TIMESTAMP WITH TIME ZONE,
    UNIQUE (mahasiswa_id, tahun_akademik_id)
);

CREATE TABLE krs_detail (
    krs_detail_id SERIAL PRIMARY KEY,
    krs_id INT NOT NULL REFERENCES krs(krs_id) ON DELETE CASCADE,
    kelas_id INT NOT NULL REFERENCES kelas(kelas_id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (krs_id, kelas_id) -- Mencegah pengambilan kelas yang sama dua kali dalam satu KRS
);

-- Catatan implementasi:
-- - Anti-bentrok jadwal ruang/dosen/mahasiswa divalidasi di service layer (Express)
--   dan dijalankan dalam transaksi DB untuk mencegah race condition (mis. SELECT ... FOR UPDATE).
-- - Kelayakan pengisian KRS: mahasiswa.status_mahasiswa harus 'aktif'.

-- ============================================================================
-- 7. TABEL TRANSAKSI PRESENSI & PENILAIAN MAHASISWA
-- ============================================================================
CREATE TABLE presensi (
    presensi_id SERIAL PRIMARY KEY,
    krs_detail_id INT NOT NULL REFERENCES krs_detail(krs_detail_id) ON DELETE CASCADE,
    pertemuan_ke INT NOT NULL CHECK (pertemuan_ke BETWEEN 1 AND 16),
    tanggal_pertemuan DATE NOT NULL,
    status_kehadiran VARCHAR(15) NOT NULL CHECK (status_kehadiran IN ('hadir', 'izin', 'sakit', 'alpa')),
    keterangan TEXT,
    UNIQUE (krs_detail_id, pertemuan_ke)
);

CREATE TABLE nilai (
    nilai_id SERIAL PRIMARY KEY,
    krs_detail_id INT NOT NULL UNIQUE REFERENCES krs_detail(krs_detail_id) ON DELETE CASCADE,
    nilai_tugas NUMERIC(5,2) CHECK (nilai_tugas BETWEEN 0 AND 100),
    nilai_uts NUMERIC(5,2) CHECK (nilai_uts BETWEEN 0 AND 100),
    nilai_uas NUMERIC(5,2) CHECK (nilai_uas BETWEEN 0 AND 100),
    nilai_akhir NUMERIC(5,2) CHECK (nilai_akhir BETWEEN 0 AND 100),
    nilai_huruf VARCHAR(2) CHECK (nilai_huruf IN ('A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D', 'E')),
    bobot NUMERIC(3,2) CHECK (bobot BETWEEN 0.00 AND 4.00),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 8. INDEKS TAMBAHAN UNTUK OPTIMALISASI QUERY
-- ============================================================================
CREATE INDEX idx_mahasiswa_prodi ON mahasiswa(prodi_id);
CREATE INDEX idx_dosen_prodi ON dosen(prodi_id);
CREATE INDEX idx_kelas_tahun ON kelas(tahun_akademik_id);
CREATE INDEX idx_jadwal_ruang_waktu ON jadwal_kuliah(hari, ruangan, jam_mulai, jam_selesai);
CREATE INDEX idx_krs_mahasiswa ON krs(mahasiswa_id);
CREATE INDEX idx_presensi_krs_detail ON presensi(krs_detail_id);

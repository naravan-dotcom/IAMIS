/**
 * IAMIS Dummy Seed (belum ke DB)
 * Sumber: diselaraskan dengan bcplan.md + schema (prodi/MK/KRS/presensi/nilai).
 * Catatan:
 * - Data sintetis/anonim (demo).
 * - passwordDemo hanya untuk simulasi login; saat masuk DB gunakan hash bcrypt.
 * - Status KRS: draft | diajukan | disetujui | ditolak
 */

export const users = [
  { user_id: 1, username: 'admin_akademik', email: 'admin.akademik@unhas.ac.id', passwordDemo: 'admin123', role: 'admin', is_active: true },
  { user_id: 2, username: 'dosen_hendra',   email: 'hendra.wijaya@unhas.ac.id',   passwordDemo: 'dosen123', role: 'dosen', is_active: true },
  { user_id: 3, username: 'dosen_siti',     email: 'siti.aminah@unhas.ac.id',     passwordDemo: 'dosen123', role: 'dosen', is_active: true },
  { user_id: 4, username: 'mhs_andi',       email: 'andi.pratama@student.unhas.ac.id', passwordDemo: 'mhs123', role: 'mahasiswa', is_active: true },
  { user_id: 5, username: 'mhs_nadia',      email: 'nadia.putri@student.unhas.ac.id',  passwordDemo: 'mhs123', role: 'mahasiswa', is_active: true },
  { user_id: 6, username: 'mhs_reza',       email: 'reza.saputra@student.unhas.ac.id', passwordDemo: 'mhs123', role: 'mahasiswa', is_active: true },
  { user_id: 7, username: 'mhs_bima',       email: 'bima.aktif@student.unhas.ac.id',   passwordDemo: 'mhs123', role: 'mahasiswa', is_active: true },
];

export const programStudi = [
  { prodi_id: 1, kode_prodi: 'H07', nama_prodi: 'Sistem Informasi', jenjang: 'S1', fakultas: 'Matematika dan Ilmu Pengetahuan Alam' },
  { prodi_id: 2, kode_prodi: 'D12', nama_prodi: 'Teknik Informatika', jenjang: 'S1', fakultas: 'Teknik' },
];

export const tahunAkademik = [
  { tahun_akademik_id: 1, kode_semester: '20252', nama_semester: 'Genap 2025/2026',  is_aktif: false, tanggal_mulai: '2026-02-02', tanggal_selesai: '2026-06-26' },
  { tahun_akademik_id: 2, kode_semester: '20261', nama_semester: 'Ganjil 2026/2027', is_aktif: true,  tanggal_mulai: '2026-08-17', tanggal_selesai: '2026-12-22' },
];

export const dosen = [
  { dosen_id: 1, user_id: 2, prodi_id: 1, nidn: '0014088203', nama_lengkap: 'Hendra Wijaya', gelar_depan: 'Dr. Ir.', gelar_belakang: 'M.Kom.',     bidang_keahlian: 'Rekayasa Perangkat Lunak & Arsitektur Enterprise', no_telepon: '081241009911' },
  { dosen_id: 2, user_id: 3, prodi_id: 1, nidn: '0022058801', nama_lengkap: 'Siti Aminah',   gelar_depan: '',        gelar_belakang: 'S.Kom., M.T.', bidang_keahlian: 'Basis Data Terdistribusi & Data Engineering',      no_telepon: '081355201188' },
];

export const mahasiswa = [
  { mahasiswa_id: 1, user_id: 4, prodi_id: 1, dosen_wali_id: 1, nim: 'H071241012', nama_lengkap: 'Andi Pratama', angkatan: 2024, status_mahasiswa: 'aktif' },
  { mahasiswa_id: 2, user_id: 5, prodi_id: 1, dosen_wali_id: 1, nim: 'H071241045', nama_lengkap: 'Nadia Putri',  angkatan: 2024, status_mahasiswa: 'aktif' },
  { mahasiswa_id: 3, user_id: 6, prodi_id: 1, dosen_wali_id: 2, nim: 'H071231088', nama_lengkap: 'Reza Saputra', angkatan: 2023, status_mahasiswa: 'aktif' },
  { mahasiswa_id: 4, user_id: 7, prodi_id: 1, dosen_wali_id: 2, nim: 'H071241099', nama_lengkap: 'Bima Aditya',  angkatan: 2024, status_mahasiswa: 'cuti' }, // demo: nonaktif untuk KRS
];

export const mataKuliah = [
  { mk_id: 1,  prodi_id: 1, kode_mk: '24H071301', nama_mk: 'Rekayasa Perangkat Lunak',               sks: 3, semester_paket: 5, jenis_mk: 'wajib' },
  { mk_id: 2,  prodi_id: 1, kode_mk: '24H071302', nama_mk: 'Basis Data Lanjut',                       sks: 3, semester_paket: 5, jenis_mk: 'wajib' },
  { mk_id: 3,  prodi_id: 1, kode_mk: '24H071303', nama_mk: 'Analisis & Perancangan Sistem Informasi', sks: 4, semester_paket: 5, jenis_mk: 'wajib' },
  { mk_id: 4,  prodi_id: 1, kode_mk: '24H071304', nama_mk: 'Pemrograman Web Terintegrasi',            sks: 3, semester_paket: 5, jenis_mk: 'wajib' },
  { mk_id: 5,  prodi_id: 1, kode_mk: '24H071305', nama_mk: 'Kecerdasan Buatan & Pembelajaran Mesin',  sks: 3, semester_paket: 5, jenis_mk: 'pilihan' },
  { mk_id: 6,  prodi_id: 1, kode_mk: '24H071306', nama_mk: 'Tata Kelola Teknologi Informasi',         sks: 3, semester_paket: 5, jenis_mk: 'pilihan' },
  { mk_id: 7,  prodi_id: 2, kode_mk: '24D121301', nama_mk: 'Jaringan Komputer & Keamanan Siber',      sks: 3, semester_paket: 5, jenis_mk: 'wajib' },
  { mk_id: 8,  prodi_id: 1, kode_mk: '24H071201', nama_mk: 'Basis Data',                              sks: 3, semester_paket: 3, jenis_mk: 'wajib' },
  { mk_id: 9,  prodi_id: 1, kode_mk: '24H071202', nama_mk: 'Pemrograman Web Dasar',                   sks: 3, semester_paket: 3, jenis_mk: 'wajib' },
  { mk_id: 10, prodi_id: 1, kode_mk: '24H071101', nama_mk: 'Algoritma & Pemrograman',                 sks: 3, semester_paket: 1, jenis_mk: 'wajib' },
];

// prasyarat: mk_id butuh mk_prasyarat_id lulus
export const mataKuliahPrasyarat = [
  { mk_id: 2, mk_prasyarat_id: 8 },  // Basis Data Lanjut <- Basis Data
  { mk_id: 4, mk_prasyarat_id: 9 },  // Web Terintegrasi <- Web Dasar
  { mk_id: 5, mk_prasyarat_id: 10 }, // Kecerdasan Buatan <- Algoritma & Pemrograman
];

export const kelas = [
  { kelas_id: 1, mk_id: 1, dosen_id: 1, tahun_akademik_id: 2, nama_kelas: 'Kelas A', kuota: 40 },
  { kelas_id: 2, mk_id: 1, dosen_id: 1, tahun_akademik_id: 2, nama_kelas: 'Kelas B', kuota: 35 },
  { kelas_id: 3, mk_id: 2, dosen_id: 2, tahun_akademik_id: 2, nama_kelas: 'Kelas A', kuota: 40 },
  { kelas_id: 4, mk_id: 3, dosen_id: 1, tahun_akademik_id: 2, nama_kelas: 'Kelas A', kuota: 35 },
  { kelas_id: 5, mk_id: 4, dosen_id: 2, tahun_akademik_id: 2, nama_kelas: 'Kelas A', kuota: 30 },
  { kelas_id: 6, mk_id: 5, dosen_id: 2, tahun_akademik_id: 2, nama_kelas: 'Kelas A', kuota: 25 },
  { kelas_id: 7, mk_id: 6, dosen_id: 1, tahun_akademik_id: 2, nama_kelas: 'Kelas A', kuota: 30 },
  { kelas_id: 8, mk_id: 2, dosen_id: 2, tahun_akademik_id: 2, nama_kelas: 'Kelas B', kuota: 1 }, // demo: kuota kecil/penuh
];

export const jadwalKuliah = [
  { jadwal_id: 1, kelas_id: 1, hari: 'Senin',  jam_mulai: '08:00', jam_selesai: '10:30', ruangan: 'LAB-SI-01' },
  { jadwal_id: 2, kelas_id: 2, hari: 'Rabu',   jam_mulai: '13:30', jam_selesai: '16:00', ruangan: 'LAB-SI-01' },
  { jadwal_id: 3, kelas_id: 3, hari: 'Selasa', jam_mulai: '09:00', jam_selesai: '11:30', ruangan: 'LAB-DB-02' },
  { jadwal_id: 4, kelas_id: 4, hari: 'Kamis',  jam_mulai: '08:00', jam_selesai: '11:20', ruangan: 'R-TEORI-301' },
  { jadwal_id: 5, kelas_id: 5, hari: 'Rabu',   jam_mulai: '08:00', jam_selesai: '10:30', ruangan: 'LAB-WEB-01' },
  { jadwal_id: 6, kelas_id: 6, hari: 'Jumat',  jam_mulai: '09:00', jam_selesai: '11:30', ruangan: 'R-TEORI-204' },
  { jadwal_id: 7, kelas_id: 7, hari: 'Selasa', jam_mulai: '13:00', jam_selesai: '15:30', ruangan: 'R-TEORI-302' },
  { jadwal_id: 8, kelas_id: 8, hari: 'Kamis',  jam_mulai: '13:00', jam_selesai: '15:30', ruangan: 'LAB-DB-02' },
];

export const krs = [
  { krs_id: 1, mahasiswa_id: 1, tahun_akademik_id: 2, status_krs: 'disetujui', total_sks: 13, catatan_pa: 'Rencana studi sesuai. Pertahankan performa akademik.', tanggal_pengajuan: '2026-08-15T09:30:00+08:00', tanggal_persetujuan: '2026-08-18T14:20:00+08:00' },
  { krs_id: 2, mahasiswa_id: 2, tahun_akademik_id: 2, status_krs: 'diajukan',  total_sks: 13, catatan_pa: null, tanggal_pengajuan: '2026-08-20T10:05:00+08:00', tanggal_persetujuan: null },
  { krs_id: 3, mahasiswa_id: 3, tahun_akademik_id: 2, status_krs: 'disetujui', total_sks: 10, catatan_pa: 'Disetujui sesuai paket semester.', tanggal_pengajuan: '2026-08-16T08:10:00+08:00', tanggal_persetujuan: '2026-08-19T08:30:00+08:00' },
  { krs_id: 4, mahasiswa_id: 4, tahun_akademik_id: 2, status_krs: 'draft',     total_sks: 3,  catatan_pa: null, tanggal_pengajuan: null, tanggal_persetujuan: null }, // mahasiswa cuti (demo validasi)
  { krs_id: 5, mahasiswa_id: 1, tahun_akademik_id: 1, status_krs: 'disetujui', total_sks: 6,  catatan_pa: 'Semester lalu disetujui.', tanggal_pengajuan: '2026-02-10T09:00:00+08:00', tanggal_persetujuan: '2026-02-11T09:00:00+08:00' },
  { krs_id: 6, mahasiswa_id: 3, tahun_akademik_id: 1, status_krs: 'ditolak',   total_sks: 6,  catatan_pa: 'MK prasyarat belum terpenuhi. Silakan revisi dan ajukan ulang.', tanggal_pengajuan: '2026-02-09T10:00:00+08:00', tanggal_persetujuan: null },
];

export const krsDetail = [
  { krs_detail_id: 1,  krs_id: 1, kelas_id: 1 }, // Andi: RPL A
  { krs_detail_id: 2,  krs_id: 1, kelas_id: 3 }, // Andi: Basis Data Lanjut A
  { krs_detail_id: 3,  krs_id: 1, kelas_id: 4 }, // Andi: APSI A
  { krs_detail_id: 4,  krs_id: 1, kelas_id: 5 }, // Andi: Web Terintegrasi A
  { krs_detail_id: 5,  krs_id: 2, kelas_id: 1 }, // Nadia: RPL A
  { krs_detail_id: 6,  krs_id: 2, kelas_id: 4 }, // Nadia: APSI A
  { krs_detail_id: 7,  krs_id: 2, kelas_id: 7 }, // Nadia: Tata Kelola TI A
  { krs_detail_id: 8,  krs_id: 3, kelas_id: 1 }, // Reza: RPL A
  { krs_detail_id: 9,  krs_id: 3, kelas_id: 3 }, // Reza: Basis Data Lanjut A
  { krs_detail_id: 10, krs_id: 3, kelas_id: 4 }, // Reza: APSI A
  { krs_detail_id: 11, krs_id: 4, kelas_id: 7 }, // Bima (cuti, draft): demo blokir status nonaktif
  { krs_detail_id: 12, krs_id: 5, kelas_id: 3 }, // Andi semester lalu: Basis Data Lanjut (riwayat/prasyarat)
  { krs_detail_id: 13, krs_id: 5, kelas_id: 5 }, // Andi semester lalu: Web Terintegrasi (riwayat/prasyarat)
  { krs_detail_id: 14, krs_id: 2, kelas_id: 8 }, // Nadia: kelas kuota 1 => DEMO KELAS PENUH
  { krs_detail_id: 15, krs_id: 6, kelas_id: 3 }, // Reza ditolak semester lalu
  { krs_detail_id: 16, krs_id: 6, kelas_id: 5 }, // Reza ditolak semester lalu
];

export const presensi = [
  { presensi_id: 1,  krs_detail_id: 1, pertemuan_ke: 1, tanggal_pertemuan: '2026-08-24', status_kehadiran: 'hadir', keterangan: null },
  { presensi_id: 2,  krs_detail_id: 1, pertemuan_ke: 2, tanggal_pertemuan: '2026-08-31', status_kehadiran: 'hadir', keterangan: null },
  { presensi_id: 3,  krs_detail_id: 1, pertemuan_ke: 3, tanggal_pertemuan: '2026-09-07', status_kehadiran: 'izin',  keterangan: 'Delegasi lomba' },
  { presensi_id: 4,  krs_detail_id: 8, pertemuan_ke: 1, tanggal_pertemuan: '2026-08-24', status_kehadiran: 'hadir', keterangan: null },
  { presensi_id: 5,  krs_detail_id: 8, pertemuan_ke: 2, tanggal_pertemuan: '2026-08-31', status_kehadiran: 'hadir', keterangan: null },
  { presensi_id: 6,  krs_detail_id: 8, pertemuan_ke: 3, tanggal_pertemuan: '2026-09-07', status_kehadiran: 'hadir', keterangan: null },
  { presensi_id: 7,  krs_detail_id: 2, pertemuan_ke: 1, tanggal_pertemuan: '2026-08-25', status_kehadiran: 'hadir', keterangan: null },
  { presensi_id: 8,  krs_detail_id: 2, pertemuan_ke: 2, tanggal_pertemuan: '2026-09-01', status_kehadiran: 'sakit', keterangan: null },
  { presensi_id: 9,  krs_detail_id: 3, pertemuan_ke: 1, tanggal_pertemuan: '2026-08-27', status_kehadiran: 'hadir', keterangan: null },
  { presensi_id: 10, krs_detail_id: 3, pertemuan_ke: 2, tanggal_pertemuan: '2026-09-03', status_kehadiran: 'hadir', keterangan: null },
];

export const nilai = [
  { nilai_id: 1, krs_detail_id: 1,  nilai_tugas: 88.00, nilai_uts: 85.00, nilai_uas: 90.00, nilai_akhir: 87.90, nilai_huruf: 'A',  bobot: 4.00 },
  { nilai_id: 2, krs_detail_id: 2,  nilai_tugas: 84.00, nilai_uts: 80.00, nilai_uas: 82.00, nilai_akhir: 82.00, nilai_huruf: 'A-', bobot: 3.75 },
  { nilai_id: 3, krs_detail_id: 3,  nilai_tugas: 90.00, nilai_uts: 86.00, nilai_uas: 88.00, nilai_akhir: 88.00, nilai_huruf: 'A',  bobot: 4.00 },
  { nilai_id: 4, krs_detail_id: 4,  nilai_tugas: 82.00, nilai_uts: 78.00, nilai_uas: 84.00, nilai_akhir: 81.60, nilai_huruf: 'A-', bobot: 3.75 },
  { nilai_id: 5, krs_detail_id: 8,  nilai_tugas: 78.00, nilai_uts: 75.00, nilai_uas: 80.00, nilai_akhir: 77.90, nilai_huruf: 'B+', bobot: 3.50 },
  { nilai_id: 6, krs_detail_id: 12, nilai_tugas: 80.00, nilai_uts: 82.00, nilai_uas: 84.00, nilai_akhir: 82.20, nilai_huruf: 'A-', bobot: 3.75 }, // riwayat (prasyarat)
  { nilai_id: 7, krs_detail_id: 13, nilai_tugas: 79.00, nilai_uts: 80.00, nilai_uas: 81.00, nilai_akhir: 80.10, nilai_huruf: 'A-', bobot: 3.75 }, // riwayat (prasyarat)
];

// Helper ringkas (opsional, untuk backend sementara tanpa DB)
export const db = {
  users,
  programStudi,
  tahunAkademik,
  dosen,
  mahasiswa,
  mataKuliah,
  mataKuliahPrasyarat,
  kelas,
  jadwalKuliah,
  krs,
  krsDetail,
  presensi,
  nilai,
};

export default db;

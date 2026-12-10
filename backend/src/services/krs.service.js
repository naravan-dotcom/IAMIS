
import { withTransaction, query } from '../config/db.js';
import * as krsRepo from '../repositories/krs.repository.js';
import * as masterRepo from '../repositories/master.repository.js';

function httpError(status, message, details) {
  const err = new Error(message);
  err.status = status;
  if (details !== undefined) err.details = details;
  return err;
}

function isOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

async function getActiveTaOrThrow() {
  const ta = await masterRepo.getActiveTahunAkademik();
  if (!ta) throw httpError(400, 'Tidak ada tahun akademik aktif');
  return ta;
}

async function getMahasiswaOrThrow(client, mahasiswaId) {
  const { rows } = await client.query('SELECT * FROM mahasiswa WHERE mahasiswa_id = $1 LIMIT 1', [mahasiswaId]);
  if (!rows[0]) throw httpError(404, 'Mahasiswa tidak ditemukan');
  return rows[0];
}

export async function getMyKrs(mahasiswaId) {
  const ta = await getActiveTaOrThrow();
  const header = await krsRepo.getKrsHeader(mahasiswaId, ta.tahun_akademik_id);
  if (!header) {
    return {
      tahun_akademik: ta,
      krs: null,
      details: [],
      summary: { total_sks: 0, jumlah_mk: 0 },
    };
  }
  const details = await krsRepo.getKrsDetails(header.krs_id);
  return {
    tahun_akademik: { tahun_akademik_id: ta.tahun_akademik_id, kode_semester: ta.kode_semester, nama_semester: ta.nama_semester },
    krs: header,
    details,
    summary: { total_sks: header.total_sks, jumlah_mk: details.length },
  };
}

export async function addKelasToKrs(mahasiswaId, kelasId) {
  const ta = await getActiveTaOrThrow();
  return withTransaction(async (client) => {
    const mhs = await getMahasiswaOrThrow(client, mahasiswaId);
    if (mhs.status_mahasiswa !== 'aktif') {
      throw httpError(400, `Status mahasiswa ${mhs.status_mahasiswa.toUpperCase()}. Hanya mahasiswa aktif yang dapat mengisi KRS.`);
    }

    let krs = await krsRepo.findKrsByMahasiswaSemester(client, mahasiswaId, ta.tahun_akademik_id);
    if (!krs) krs = await krsRepo.createKrs(client, mahasiswaId, ta.tahun_akademik_id);
    if (!['draft', 'ditolak'].includes(krs.status_krs)) {
      throw httpError(400, 'Perubahan KRS hanya diizinkan saat status draft atau ditolak');
    }

    const kelas = await krsRepo.getKelasForEnroll(client, kelasId);
    if (!kelas) throw httpError(404, 'Kelas tidak ditemukan');
    if (kelas.tahun_akademik_id !== ta.tahun_akademik_id) {
      throw httpError(400, 'Kelas bukan pada tahun akademik aktif');
    }

    const existing = await krsRepo.getKrsDetailMkIds(client, krs.krs_id);
    if (existing.some((d) => Number(d.kelas_id) === Number(kelasId))) {
      throw httpError(400, 'Kelas ini sudah ada dalam KRS');
    }
    if (existing.some((d) => Number(d.mk_id) === Number(kelas.mk_id))) {
      throw httpError(400, `Mata kuliah ${kelas.nama_mk} sudah diambil di kelas lain`);
    }

    const missingPra = await krsRepo.getMissingPrereqs(client, mahasiswaId, kelas.mk_id);
    if (missingPra.length > 0) {
      throw httpError(400, `Prasyarat belum terpenuhi: ${missingPra.map((m) => m.kode_mk).join(', ')}`, { missing_prasyarat: missingPra });
    }

    const currentSks = existing.reduce((sum, d) => sum + Number(d.sks || 0), 0);
    if (currentSks + Number(kelas.sks) > 24) {
      throw httpError(400, `Batas maksimal 24 SKS terlampaui (saat ini ${currentSks}, tambah ${kelas.sks})`);
    }

    const enrolled = await krsRepo.countEnrolled(client, kelasId);
    if (enrolled >= Number(kelas.kuota)) {
      throw httpError(400, `Kuota kelas penuh (${enrolled}/${kelas.kuota})`);
    }

    const existingKelasIds = existing.map((d) => d.kelas_id);
    const targetJadwal = await krsRepo.getJadwalByKelasIds(client, [kelasId]);
    const existingJadwal = await krsRepo.getJadwalByKelasIds(client, existingKelasIds);
    for (const tj of targetJadwal) {
      for (const ej of existingJadwal) {
        if (tj.hari === ej.hari && isOverlap(tj.jam_mulai, tj.jam_selesai, ej.jam_mulai, ej.jam_selesai)) {
          throw httpError(400, `Bentrok jadwal dengan kelas lain (${ej.hari} ${ej.jam_mulai}-${ej.jam_selesai})`);
        }
      }
    }

    const detail = await krsRepo.insertKrsDetail(client, krs.krs_id, kelasId);
    const totalSks = await krsRepo.recalcTotalSks(client, krs.krs_id);
    return { detail, total_sks: totalSks, krs_id: krs.krs_id };
  });
}

export async function removeKelasFromKrs(mahasiswaId, krsDetailId) {
  const ta = await getActiveTaOrThrow();
  return withTransaction(async (client) => {
    const krs = await krsRepo.findKrsByMahasiswaSemester(client, mahasiswaId, ta.tahun_akademik_id);
    if (!krs) throw httpError(404, 'KRS tidak ditemukan');
    if (!['draft', 'ditolak'].includes(krs.status_krs)) {
      throw httpError(400, 'Perubahan KRS hanya diizinkan saat status draft atau ditolak');
    }
    const removed = await krsRepo.deleteKrsDetail(client, krs.krs_id, krsDetailId);
    if (!removed) throw httpError(404, 'Detail KRS tidak ditemukan');
    const totalSks = await krsRepo.recalcTotalSks(client, krs.krs_id);
    return { krs_id: krs.krs_id, total_sks: totalSks };
  });
}

export async function submitMyKrs(mahasiswaId) {
  const ta = await getActiveTaOrThrow();
  return withTransaction(async (client) => {
    const mhs = await getMahasiswaOrThrow(client, mahasiswaId);
    if (mhs.status_mahasiswa !== 'aktif') {
      throw httpError(400, `Status mahasiswa ${mhs.status_mahasiswa.toUpperCase()}. Hanya mahasiswa aktif yang dapat mengajukan KRS.`);
    }
    const krs = await krsRepo.findKrsByMahasiswaSemester(client, mahasiswaId, ta.tahun_akademik_id);
    if (!krs) throw httpError(404, 'KRS belum ada. Tambahkan kelas terlebih dahulu.');
    if (!['draft', 'ditolak'].includes(krs.status_krs)) {
      throw httpError(400, 'KRS hanya dapat diajukan saat status draft atau ditolak');
    }

    const details = await krsRepo.getKrsDetailMkIds(client, krs.krs_id);
    if (details.length === 0) throw httpError(400, 'KRS kosong. Pilih minimal satu kelas.');
    const totalSks = details.reduce((s, d) => s + Number(d.sks || 0), 0);
    if (totalSks > 24) throw httpError(400, 'Total SKS melebihi 24');

    // Re-validate prerequisites on submit
    for (const d of details) {
      const missing = await krsRepo.getMissingPrereqs(client, mahasiswaId, d.mk_id);
      if (missing.length > 0) {
        throw httpError(400, `Prasyarat belum terpenuhi untuk ${d.kode_mk}: ${missing.map((m) => m.kode_mk).join(', ')}`);
      }
    }

    // Re-validate quota and schedule conflicts on submit (best-case safety)
    const kelasIds = details.map((d) => d.kelas_id);
    for (const d of details) {
      const enrolled = await krsRepo.countEnrolled(client, d.kelas_id);
      // countEnrolled includes this KRS (draft/diajukan/disetujui) which is expected
      const kelasRow = await krsRepo.getKelasForEnroll(client, d.kelas_id);
      if (kelasRow && enrolled > Number(kelasRow.kuota)) {
        throw httpError(400, `Kuota kelas penuh untuk ${d.kode_mk} (${kelasRow.nama_kelas})`);
      }
    }
    const jadwals = await krsRepo.getJadwalByKelasIds(client, kelasIds);
    for (let i = 0; i < jadwals.length; i++) {
      for (let j = i + 1; j < jadwals.length; j++) {
        const a = jadwals[i], b = jadwals[j];
        if (a.kelas_id !== b.kelas_id && a.hari === b.hari && isOverlap(a.jam_mulai, a.jam_selesai, b.jam_mulai, b.jam_selesai)) {
          throw httpError(400, `Bentrok jadwal antar kelas pada ${a.hari} ${a.jam_mulai}-${a.jam_selesai}`);
        }
      }
    }

    await krsRepo.recalcTotalSks(client, krs.krs_id);
    const submitted = await krsRepo.submitKrs(client, krs.krs_id);
    return submitted;
  });
}

export async function listKrsForPa(dosenId, tahunAkademikId) {
  let taId = tahunAkademikId ? Number(tahunAkademikId) : null;
  if (!taId) {
    const ta = await getActiveTaOrThrow();
    taId = ta.tahun_akademik_id;
  }
  return krsRepo.listKrsForPa(dosenId, taId);
}

export async function reviewKrsByPa({ dosenId, krsId, action, catatanPa }) {
  return withTransaction(async (client) => {
    const krs = await krsRepo.getKrsByIdForPa(client, krsId);
    if (!krs) throw httpError(404, 'KRS tidak ditemukan');
    if (Number(krs.dosen_wali_id) !== Number(dosenId)) {
      throw httpError(403, 'KRS ini bukan milik mahasiswa bimbingan Anda');
    }
    if (krs.status_krs !== 'diajukan') {
      throw httpError(400, 'Hanya KRS berstatus diajukan yang dapat diproses');
    }

    let status;
    if (action === 'approve') status = 'disetujui';
    else if (action === 'reject') status = 'ditolak';
    else throw httpError(400, 'Action tidak valid (gunakan approve/reject)');

    if (status === 'ditolak' && !String(catatanPa || '').trim()) {
      throw httpError(400, 'Catatan PA wajib diisi saat menolak/meminta revisi');
    }

    return krsRepo.setKrsStatus(client, krsId, status, catatanPa || null);
  });
}


export async function getKrsDetailById(user, krsId) {
  const header = await krsRepo.getKrsHeaderById(krsId);
  if (!header) throw httpError(404, 'KRS tidak ditemukan');
  if (user.role === 'dosen' && Number(header.dosen_wali_id) !== Number(user.dosen_id)) {
    throw httpError(403, 'KRS ini bukan milik mahasiswa bimbingan Anda');
  }
  const details = await krsRepo.getKrsDetails(krsId);
  return { krs: header, details, summary: { total_sks: header.total_sks, jumlah_mk: details.length } };
}
export async function listKrsMonitoring(tahunAkademikId) {
  let taId = tahunAkademikId ? Number(tahunAkademikId) : null;
  if (!taId) {
    const ta = await getActiveTaOrThrow();
    taId = ta.tahun_akademik_id;
  }
  return krsRepo.listKrsMonitoring(taId);
}

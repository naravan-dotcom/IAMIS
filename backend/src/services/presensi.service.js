
import { withTransaction } from '../config/db.js';
import * as repo from '../repositories/presensi.repository.js';
import * as masterRepo from '../repositories/master.repository.js';

function httpError(status, message) { const e = new Error(message); e.status = status; return e; }

export async function getKelasPeserta(dosenId, kelasId) {
  return repo.listKelasPesertaForDosen(dosenId, kelasId);
}

export async function getPresensiKelas(dosenId, kelasId) {
  return repo.getPresensiByKelas(dosenId, kelasId);
}

export async function inputPresensiBatch(dosenId, kelasId, payload) {
  const { pertemuan_ke, tanggal_pertemuan, items } = payload || {};
  if (!pertemuan_ke || !tanggal_pertemuan || !Array.isArray(items)) {
    throw httpError(400, 'pertemuan_ke, tanggal_pertemuan, dan items wajib diisi');
  }
  return withTransaction(async (client) => {
    const owns = await repo.assertDosenOwnsKelas(client, dosenId, kelasId);
    if (!owns) throw httpError(403, 'Kelas ini bukan milik dosen login');

    const saved = [];
    for (const item of items) {
      const krsDetailId = Number(item.krs_detail_id);
      const status = item.status_kehadiran;
      if (!krsDetailId || !['hadir','izin','sakit','alpa'].includes(status)) {
        throw httpError(400, 'Item presensi tidak valid');
      }
      const inClass = await repo.getKrsDetailInKelas(client, krsDetailId, kelasId);
      if (!inClass) throw httpError(400, `krs_detail_id ${krsDetailId} tidak termasuk kelas ini`);
      saved.push(await repo.upsertPresensi(client, {
        krsDetailId,
        pertemuanKe: Number(pertemuan_ke),
        tanggalPertemuan: tanggal_pertemuan,
        statusKehadiran: status,
        keterangan: item.keterangan || null,
      }));
    }
    return { kelas_id: kelasId, pertemuan_ke: Number(pertemuan_ke), jumlah: saved.length, data: saved };
  });
}

export async function rekapPresensi(tahunAkademikId) {
  let taId = tahunAkademikId ? Number(tahunAkademikId) : null;
  if (!taId) { const ta = await masterRepo.getActiveTahunAkademik(); taId = ta?.tahun_akademik_id; }
  if (!taId) return [];
  return repo.rekapPresensiByKelas(taId);
}

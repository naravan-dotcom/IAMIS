
import * as masterRepo from '../repositories/master.repository.js';
import * as krsRepo from '../repositories/krs.repository.js';
import * as nilaiRepo from '../repositories/nilai.repository.js';
import * as presensiRepo from '../repositories/presensi.repository.js';

async function taIdOf(param) {
  if (param) return Number(param);
  const ta = await masterRepo.getActiveTahunAkademik();
  return ta?.tahun_akademik_id || null;
}

export async function rekapKrs(tahunAkademikId) {
  const id = await taIdOf(tahunAkademikId); if (!id) return [];
  return krsRepo.listKrsMonitoring(id);
}
export async function rekapNilai(tahunAkademikId) {
  const id = await taIdOf(tahunAkademikId); if (!id) return [];
  return nilaiRepo.getRekapNilai(id);
}
export async function rekapPresensi(tahunAkademikId) {
  const id = await taIdOf(tahunAkademikId); if (!id) return [];
  return presensiRepo.rekapPresensiByKelas(id);
}

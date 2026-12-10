
import * as repo from '../repositories/kelas.repository.js';
import * as masterRepo from '../repositories/master.repository.js';

export async function listKelas(tahunAkademikId) {
  let taId = tahunAkademikId ? Number(tahunAkademikId) : null;
  if (!taId) {
    const active = await masterRepo.getActiveTahunAkademik();
    taId = active?.tahun_akademik_id;
  }
  if (!taId) return [];
  return repo.listKelasByTahunAkademik(taId);
}

export async function listKelasDosen(dosenId, tahunAkademikId) {
  let taId = tahunAkademikId ? Number(tahunAkademikId) : null;
  if (!taId) {
    const active = await masterRepo.getActiveTahunAkademik();
    taId = active?.tahun_akademik_id;
  }
  if (!taId) return [];
  return repo.listKelasByDosen(dosenId, taId);
}


import * as masterRepo from '../repositories/master.repository.js';
import * as repo from '../repositories/dashboard.repository.js';
import * as nilaiRepo from '../repositories/nilai.repository.js';

export async function getDashboard(user) {
  const ta = await masterRepo.getActiveTahunAkademik();
  if (!ta) return { tahun_akademik: null, ringkasan: null };
  if (user.role === 'admin') {
    return { tahun_akademik: ta, ringkasan: await repo.adminDashboard(ta.tahun_akademik_id) };
  }
  if (user.role === 'dosen') {
    return { tahun_akademik: ta, ringkasan: await repo.dosenDashboard(user.dosen_id, ta.tahun_akademik_id) };
  }
  if (user.role === 'mahasiswa') {
    const krs = await repo.mahasiswaDashboard(user.mahasiswa_id, ta.tahun_akademik_id);
    const ipk = await nilaiRepo.getIpkKumulatif(user.mahasiswa_id);
    return { tahun_akademik: ta, ringkasan: { krs, ipk } };
  }
  return { tahun_akademik: ta, ringkasan: null };
}

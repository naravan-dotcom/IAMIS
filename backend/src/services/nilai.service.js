
import { withTransaction } from '../config/db.js';
import * as repo from '../repositories/nilai.repository.js';
import * as presensiRepo from '../repositories/presensi.repository.js';
import * as masterRepo from '../repositories/master.repository.js';

function httpError(status, message) { const e = new Error(message); e.status = status; return e; }

export function hitungNilai(nilaiTugas, nilaiUts, nilaiUas) {
  const t = Number(nilaiTugas); const u = Number(nilaiUts); const a = Number(nilaiUas);
  for (const [name, v] of [['nilai_tugas', t], ['nilai_uts', u], ['nilai_uas', a]]) {
    if (Number.isNaN(v) || v < 0 || v > 100) throw httpError(400, `${name} harus 0-100`);
  }
  const akhir = Number(((t * 0.30) + (u * 0.30) + (a * 0.40)).toFixed(2));
  let huruf = 'E'; let bobot = 0.00;
  if (akhir >= 85) { huruf = 'A'; bobot = 4.00; }
  else if (akhir >= 80) { huruf = 'A-'; bobot = 3.75; }
  else if (akhir >= 75) { huruf = 'B+'; bobot = 3.50; }
  else if (akhir >= 70) { huruf = 'B'; bobot = 3.00; }
  else if (akhir >= 65) { huruf = 'B-'; bobot = 2.75; }
  else if (akhir >= 60) { huruf = 'C+'; bobot = 2.50; }
  else if (akhir >= 55) { huruf = 'C'; bobot = 2.00; }
  else if (akhir >= 40) { huruf = 'D'; bobot = 1.00; }
  return { nilai_akhir: akhir, nilai_huruf: huruf, bobot };
}

export async function listNilaiKelas(dosenId, kelasId) {
  return repo.listNilaiByKelas(dosenId, kelasId);
}

export async function inputNilai(dosenId, kelasId, krsDetailId, payload) {
  const { nilai_tugas, nilai_uts, nilai_uas } = payload || {};
  return withTransaction(async (client) => {
    const owns = await presensiRepo.assertDosenOwnsKelas(client, dosenId, kelasId);
    if (!owns) throw httpError(403, 'Kelas ini bukan milik dosen login');
    const inClass = await presensiRepo.getKrsDetailInKelas(client, krsDetailId, kelasId);
    if (!inClass) throw httpError(400, 'krs_detail_id tidak termasuk kelas ini');
    const calc = hitungNilai(nilai_tugas, nilai_uts, nilai_uas);
    return repo.upsertNilai(client, {
      krsDetailId,
      nilaiTugas: Number(nilai_tugas),
      nilaiUts: Number(nilai_uts),
      nilaiUas: Number(nilai_uas),
      ...{ nilaiAkhir: calc.nilai_akhir, nilaiHuruf: calc.nilai_huruf, bobot: calc.bobot },
    });
  });
}

export async function getKhsMahasiswa(mahasiswaId, tahunAkademikId) {
  let taId = tahunAkademikId ? Number(tahunAkademikId) : null;
  if (!taId) { const ta = await masterRepo.getActiveTahunAkademik(); taId = ta?.tahun_akademik_id; }
  const items = await repo.getKhsByMahasiswaSemester(mahasiswaId, taId);
  let totalSks = 0; let totalMutu = 0;
  for (const it of items) {
    if (it.bobot != null && it.nilai_huruf) {
      totalSks += Number(it.sks);
      totalMutu += Number(it.sks) * Number(it.bobot);
    }
  }
  const ips = totalSks > 0 ? Number((totalMutu / totalSks).toFixed(2)) : 0;
  const ipk = await repo.getIpkKumulatif(mahasiswaId);
  return { tahun_akademik_id: taId, items, ips: { total_sks: totalSks, total_mutu: Number(totalMutu.toFixed(2)), ips }, ipk };
}

export async function rekapNilai(tahunAkademikId) {
  let taId = tahunAkademikId ? Number(tahunAkademikId) : null;
  if (!taId) { const ta = await masterRepo.getActiveTahunAkademik(); taId = ta?.tahun_akademik_id; }
  if (!taId) return [];
  return repo.getRekapNilai(taId);
}

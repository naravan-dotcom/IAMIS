
import { withTransaction } from '../config/db.js';
import * as repo from '../repositories/kelasAdmin.repository.js';

function httpError(status, message, details) { const e = new Error(message); e.status=status; if(details!==undefined)e.details=details; return e; }

function validateJadwalList(jadwalList=[]) {
  for (const j of jadwalList) {
    if (!j.hari || !j.jam_mulai || !j.jam_selesai || !j.ruangan) throw httpError(400,'Setiap jadwal wajib memiliki hari, jam_mulai, jam_selesai, ruangan');
    if (j.jam_selesai <= j.jam_mulai) throw httpError(400,'jam_selesai harus lebih besar dari jam_mulai');
  }
  // overlap internal
  for (let i=0;i<jadwalList.length;i++) {
    for (let k=i+1;k<jadwalList.length;k++) {
      const a=jadwalList[i], b=jadwalList[k];
      if (a.hari===b.hari && a.jam_mulai < b.jam_selesai && b.jam_mulai < a.jam_selesai) {
        throw httpError(400, `Jadwal bentrok di dalam kelas (${a.hari} ${a.jam_mulai}-${a.jam_selesai})`);
      }
    }
  }
}

async function assertNoBentrok(client, { tahunAkademikId, dosenId, jadwalList, excludeKelasId=null }) {
  for (const j of jadwalList) {
    const ruang = await repo.findBentrokRuang(client, { tahunAkademikId, hari:j.hari, jamMulai:j.jam_mulai, jamSelesai:j.jam_selesai, ruangan:j.ruangan, excludeKelasId });
    if (ruang) throw httpError(400, `Bentrok ruang ${j.ruangan} (${j.hari} ${j.jam_mulai}-${j.jam_selesai}) dengan ${ruang.kode_mk} ${ruang.nama_kelas}`);
    const dosen = await repo.findBentrokDosen(client, { tahunAkademikId, dosenId, hari:j.hari, jamMulai:j.jam_mulai, jamSelesai:j.jam_selesai, excludeKelasId });
    if (dosen) throw httpError(400, `Bentrok jadwal dosen (${j.hari} ${j.jam_mulai}-${j.jam_selesai}) dengan ${dosen.kode_mk} ${dosen.nama_kelas}`);
  }
}

export async function createKelas(d) {
  if (!d?.mk_id || !d?.dosen_id || !d?.tahun_akademik_id || !d?.nama_kelas || !d?.kuota) throw httpError(400,'mk_id,dosen_id,tahun_akademik_id,nama_kelas,kuota wajib');
  const jadwalList = Array.isArray(d.jadwal) ? d.jadwal : [];
  validateJadwalList(jadwalList);
  return withTransaction(async (client) => {
    await assertNoBentrok(client, { tahunAkademikId:d.tahun_akademik_id, dosenId:d.dosen_id, jadwalList });
    const kelas = await repo.createKelas(client, d);
    const jadwal = await repo.replaceJadwal(client, kelas.kelas_id, jadwalList);
    return { ...kelas, jadwal };
  });
}

export async function updateKelas(id, d) {
  const jadwalList = Array.isArray(d.jadwal) ? d.jadwal : [];
  validateJadwalList(jadwalList);
  return withTransaction(async (client) => {
    const existing = await repo.getKelasById(client, id); if(!existing) throw httpError(404,'Kelas tidak ditemukan');
    await assertNoBentrok(client, { tahunAkademikId:d.tahun_akademik_id, dosenId:d.dosen_id, jadwalList, excludeKelasId:id });
    const kelas = await repo.updateKelas(client, id, d);
    const jadwal = await repo.replaceJadwal(client, id, jadwalList);
    return { ...kelas, jadwal };
  });
}

export async function deleteKelas(id) {
  const ok = await repo.deleteKelas(id); if(!ok) throw httpError(404,'Kelas tidak ditemukan'); return {deleted:true};
}

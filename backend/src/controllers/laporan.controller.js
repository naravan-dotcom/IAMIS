
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/http.js';
import * as svc from '../services/laporan.service.js';

export const rekapKrs = asyncHandler(async (req,res)=> ok(res, await svc.rekapKrs(req.query.tahun_akademik_id), 'Rekap KRS'));
export const rekapNilai = asyncHandler(async (req,res)=> ok(res, await svc.rekapNilai(req.query.tahun_akademik_id), 'Rekap Nilai'));
export const rekapPresensi = asyncHandler(async (req,res)=> ok(res, await svc.rekapPresensi(req.query.tahun_akademik_id), 'Rekap Presensi'));

function toCsv(rows) {
  if (!rows || rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const esc = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v).replace(/"/g,'""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  return [headers.join(','), ...rows.map(r => headers.map(h => esc(r[h])).join(','))].join('\n');
}

export const exportCsv = asyncHandler(async (req,res)=> {
  const { jenis, tahun_akademik_id } = req.query;
  let rows;
  if (jenis === 'krs') rows = await svc.rekapKrs(tahun_akademik_id);
  else if (jenis === 'nilai') rows = await svc.rekapNilai(tahun_akademik_id);
  else if (jenis === 'presensi') rows = await svc.rekapPresensi(tahun_akademik_id);
  else return res.status(400).json({ success:false, message:'jenis harus krs|nilai|presensi' });
  const csv = toCsv(rows);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="rekap-${jenis}.csv"`);
  return res.send(csv);
});

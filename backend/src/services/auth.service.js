import { findUserByIdentifier, findUserById } from '../repositories/auth.repository.js';
import { comparePassword, signToken } from '../utils/auth.js';

function sanitizeUser(row) {
  if (!row) return null;
  return {
    user_id: row.user_id,
    username: row.username,
    email: row.email,
    role: row.role,
    is_active: row.is_active,
    nama_lengkap: row.nama_lengkap,
    mahasiswa_id: row.mahasiswa_id || null,
    nim: row.nim || null,
    status_mahasiswa: row.status_mahasiswa || null,
    dosen_wali_id: row.dosen_wali_id || null,
    dosen_id: row.dosen_id || null,
    nidn: row.nidn || null,
  };
}

export async function login({ identifier, username, email, password }) {
  const id = (identifier || username || email || '').trim();
  if (!id || !password) {
    const err = new Error('identifier/username/email dan password wajib diisi');
    err.status = 400;
    throw err;
  }

  const user = await findUserByIdentifier(id);
  if (!user) {
    const err = new Error('Kredensial tidak valid');
    err.status = 401;
    throw err;
  }
  if (!user.is_active) {
    const err = new Error('Akun nonaktif');
    err.status = 403;
    throw err;
  }

  const passwordOk = await comparePassword(password, user.password_hash);
  if (!passwordOk) {
    const err = new Error('Kredensial tidak valid');
    err.status = 401;
    throw err;
  }

  const safeUser = sanitizeUser(user);
  const token = signToken({
    sub: user.user_id,
    role: user.role,
    username: user.username,
    mahasiswa_id: user.mahasiswa_id || null,
    dosen_id: user.dosen_id || null,
  });

  return { token, user: safeUser };
}

export async function getMe(userId) {
  const user = await findUserById(userId);
  if (!user) {
    const err = new Error('User tidak ditemukan');
    err.status = 404;
    throw err;
  }
  return sanitizeUser(user);
}

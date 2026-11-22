import { EncryptJWT, jwtDecrypt } from 'jose';
import { cookies } from 'next/headers';
import { Pengguna, SessionPayload } from '@/types/database';

const COOKIE_NAME = 'session_token';
const SESSION_SECRET =
  process.env.SESSION_SECRET || 'perpus-xii-super-secret-key-32-chars-long-random-string';

let cachedKeyPromise: Promise<Uint8Array> | null = null;

// Menghasilkan kunci enkripsi 256-bit dari SESSION_SECRET menggunakan SHA-256
function getEncryptionKey(): Promise<Uint8Array> {
  if (!cachedKeyPromise) {
    const secretBytes = new TextEncoder().encode(SESSION_SECRET);
    cachedKeyPromise = crypto.subtle
      .digest('SHA-256', secretBytes)
      .then((buf) => new Uint8Array(buf));
  }
  return cachedKeyPromise;
}

// Menyusun objek payload sesi dari data pengguna
export function buatPayloadSesi(
  user: Pick<
    Pengguna,
    'id_pengguna' | 'username' | 'role' | 'wajib_ganti_password' | 'hp_terverifikasi' | 'skor'
  >,
  override?: Partial<SessionPayload>
): SessionPayload {
  return {
    id_pengguna: user.id_pengguna,
    username: user.username,
    role: user.role,
    wajib_ganti_password: user.wajib_ganti_password,
    hp_terverifikasi: user.hp_terverifikasi,
    skor: user.skor,
    ...override,
  };
}

// Mengenkripsi payload sesi dan menyimpannya ke cookie HTTP-only selama 7 hari
export async function createSession(payload: SessionPayload): Promise<string> {
  const key = await getEncryptionKey();
  const expiredInDays = 7;
  const token = await new EncryptJWT({ ...payload })
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .setIssuedAt()
    .setExpirationTime(`${expiredInDays}d`)
    .encrypt(key);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: expiredInDays * 24 * 60 * 60,
  });

  return token;
}

// Mendekripsi token cookie sesi menjadi data pengguna (atau null jika tidak valid)
export async function decryptSession(token: string): Promise<SessionPayload | null> {
  try {
    const key = await getEncryptionKey();
    const { payload } = await jwtDecrypt(token, key);
    return {
      id_pengguna: payload.id_pengguna as number,
      username: payload.username as string,
      role: payload.role as 'member' | 'petugas',
      wajib_ganti_password: (payload.wajib_ganti_password ?? 0) as number,
      hp_terverifikasi: (payload.hp_terverifikasi ?? 0) as number,
      skor: (payload.skor ?? 100) as number,
    };
  } catch {
    return null;
  }
}

// Membaca sesi pengguna yang sedang login dari cookie request saat ini
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return token ? decryptSession(token) : null;
}

// Menghapus cookie sesi saat pengguna logout
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

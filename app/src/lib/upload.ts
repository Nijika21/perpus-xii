import { mkdir, unlink, writeFile } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const MAX_COVER_BYTES = 2 * 1024 * 1024; // 2 MB (NFR-06)
const UPLOAD_SUBDIR = '/uploads/covers';

/**
 * Memeriksa magic bytes header biner gambar (JPEG, PNG, WEBP) agar tidak tertipu spoofing MIME klien.
 */
export function deteksiFormatGambar(buf: Uint8Array): 'jpg' | 'png' | 'webp' | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 && // R
    buf[1] === 0x49 && // I
    buf[2] === 0x46 && // F
    buf[3] === 0x46 && // F
    buf[8] === 0x57 && // W
    buf[9] === 0x45 && // E
    buf[10] === 0x42 && // B
    buf[11] === 0x50 // P
  ) {
    return 'webp';
  }
  return null;
}

// Menyimpan berkas sampul di folder public/uploads/covers lokal.
export async function simpanCoverBuku(file: File): Promise<{
  sukses: boolean;
  pathPublik?: string;
  pesan?: string;
}> {
  if (!file || file.size === 0) {
    return { sukses: false, pesan: 'Berkas gambar kosong.' };
  }

  if (file.size > MAX_COVER_BYTES) {
    return { sukses: false, pesan: 'Ukuran berkas cover maksimal 2 MB.' };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = deteksiFormatGambar(buffer);
  if (!ext) {
    return {
      sukses: false,
      pesan: 'Format cover harus berupa gambar JPG, PNG, atau WEBP yang valid.',
    };
  }

  const namaFile = `${crypto.randomUUID()}.${ext}`;
  const dirTujuan = path.join(process.cwd(), 'public', 'uploads', 'covers');
  await mkdir(dirTujuan, { recursive: true });
  await writeFile(path.join(dirTujuan, namaFile), buffer);

  return {
    sukses: true,
    pathPublik: `${UPLOAD_SUBDIR}/${namaFile}`,
  };
}

// Menghapus berkas sampul buku dari folder lokal jika sudah tidak digunakan
export async function hapusCoverLokal(coverPath?: string | null): Promise<void> {
  if (!coverPath || !coverPath.startsWith(`${UPLOAD_SUBDIR}/`)) return;
  const fullPath = path.join(process.cwd(), 'public', 'uploads', 'covers', path.basename(coverPath));
  try {
    await unlink(fullPath);
  } catch {
    // Berkas sudah tidak ada di disk
  }
}

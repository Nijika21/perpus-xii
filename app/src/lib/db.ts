import mysql, { Pool, PoolConnection } from 'mysql2/promise';

// Simpan pool koneksi di global agar tidak bocor saat hot-reload development
declare global {
  var __mysqlPool: Pool | undefined;
}

// Pool koneksi MariaDB / MySQL lokal dengan zona waktu WIB (+07:00)
const pool =
  globalThis.__mysqlPool ??
  mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'perpus_xii',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true,
    timezone: '+07:00',
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.__mysqlPool = pool;
}

export const db = pool;

// Menjalankan beberapa query dalam satu transaksi InnoDB (otomatis rollback jika error)
export async function jalankanTransaksi<T>(
  callback: (conn: PoolConnection) => Promise<T>
): Promise<T> {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const hasil = await callback(conn);
    await conn.commit();
    return hasil;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

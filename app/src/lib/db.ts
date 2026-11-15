import mysql, { Pool } from 'mysql2/promise';

const globalForDb = globalThis as unknown as {
  __mysqlPool?: Pool;
};

/**
 * Pool koneksi MariaDB / MySQL Lokal (XAMPP) dengan singleton pada globalThis agar tidak bocor saat HMR.
 * Menggunakan dateStrings: true dan timezone WIB (+07:00) sesuai aturan operasional aplikasi.
 */
const pool =
  globalForDb.__mysqlPool ??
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
  globalForDb.__mysqlPool = pool;
}

export const db = pool;
export default pool;

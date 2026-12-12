const mysql = require('mysql2/promise');
require('dotenv').config();

function connectionOptions() {
  const host = process.env.DB_HOST;
  const tls = process.env.DB_SSL === 'true' || host?.endsWith('.mysql.database.azure.com');
  return {
    host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: tls ? { rejectUnauthorized: true, verifyIdentity: true } : undefined,
    dateStrings: ['DATE'],
    timezone: 'Z',
    connectTimeout: 6000
  };
}

const pool = mysql.createPool({
  ...connectionOptions(),
  database: process.env.DB_NAME,
  connectionLimit: 6,
  queueLimit: 32
});

async function transaction(work) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function testConnection() {
  const [rows] = await pool.query("SHOW SESSION STATUS LIKE 'Ssl_cipher'");
  return { encrypted: Boolean(rows[0]?.Value) };
}

module.exports = { pool, connectionOptions, transaction, testConnection };

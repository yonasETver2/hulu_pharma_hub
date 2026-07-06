import mysql from "mysql2/promise";

export const dbConfig = {
  host: "localhost",
  user: "root",
  password: "123456",
  database: "hulu_pharma_hub",
};

declare global {
  var mysqlPool: mysql.Pool | undefined;
}

export const pool =
  global.mysqlPool ||
  mysql.createPool({
    ...dbConfig,

    waitForConnections: true,
    connectionLimit: 20,
    queueLimit: 0,
    connectTimeout: 10000,

    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });

if (process.env.NODE_ENV !== "production") {
  global.mysqlPool = pool;
}

export async function query(
  sql: string,
  params: any[] = []
) {
  // ✅ IMPORTANT: use query() NOT execute()
  const [rows] = await pool.query(sql, params);

  return rows;
}

export async function getConnection() {
  return await pool.getConnection();
}

// ✅ TRANSACTION HELPER
export async function withTransaction<T>(
  callback: (conn: mysql.PoolConnection) => Promise<T>
): Promise<T> {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const result = await callback(conn);

    await conn.commit();

    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}
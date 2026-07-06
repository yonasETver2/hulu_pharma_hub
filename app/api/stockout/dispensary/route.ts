import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  let conn: any;

  try {
    conn = await getConnection();

    const [rows]: any = await conn.query("CALL GetDispensaryStockOut()");

    // stored procedure structure → [[data], meta]
    const data = Array.isArray(rows) ? rows[0] : [];

    return NextResponse.json(data);

  } catch (err: any) {
    console.error("STOCK OUT ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );

  } finally {
    // 🔥 SAFE RELEASE (prevents MySQL sleep buildup)
    if (conn) {
      try {
        conn.release();
      } catch (e) {
        console.error("Connection release error:", e);
      }
    }
  }
}
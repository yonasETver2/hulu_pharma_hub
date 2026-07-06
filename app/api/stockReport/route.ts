import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  let conn: any;

  try {
    conn = await getConnection();

    const [data]: any = await conn.query("CALL GetFullProductStockReport()");

    return NextResponse.json(data[0]);

  } catch (error: any) {
    console.error("API ERROR:", error);

    return NextResponse.json(
      { error: "Failed to fetch stock data" },
      { status: 500 },
    );

  } finally {
    // 🔥 SAFE RELEASE (prevents MySQL sleep connections)
    if (conn) {
      try {
        conn.release();
      } catch (e) {
        console.error("Connection release error:", e);
      }
    }
  }
}
import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const conn = await getConnection();

  try {
    const [rows]: any = await conn.query("CALL GetUnifiedStockReport()");
const data = rows[0];

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  } finally {
    conn.release();
  }
}
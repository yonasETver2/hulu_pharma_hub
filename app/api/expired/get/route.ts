import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  let conn;

  try {
    // ✅ safe connection init
    conn = await getConnection();

    const [result]: any = await conn.query("CALL GetExpiredDrugReport()");

    // ✅ correct extraction for stored procedure
    const rawData =
      Array.isArray(result) && Array.isArray(result[0]) ? result[0] : [];

    const data = rawData.map((item: any) => ({
      ...item,
      total_quantity: Number(item.total_quantity ?? 0),
      loss_value: Number(item.loss_value ?? 0),
    }));

    return NextResponse.json(data);
  } catch (err: any) {
    console.error("EXPIRED STOCK ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 },
    );
  } finally {
    // ✅ SAFE release (prevents crash if conn is undefined)
    conn?.release();
  }
}
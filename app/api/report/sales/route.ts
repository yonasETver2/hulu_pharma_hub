// app/api/report/sales/route.ts
import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  let conn;

  try {
    conn = await getConnection();

    const { searchParams } = new URL(req.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const [rows]: any = await conn.query("CALL GetSalesChart(?, ?)", [
      from || null,
      to || null,
    ]);

    const data = Array.isArray(rows) ? rows[0] : [];

    return NextResponse.json(data);
  } catch (err: any) {
    console.error("SALES API ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  } finally {
    conn?.release();
  }
}
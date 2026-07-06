import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET(req: Request) {
  let conn;

  const { searchParams } = new URL(req.url);

  const from = searchParams.get("from") || null;
  const to = searchParams.get("to") || null;
  const search = searchParams.get("search") || null;

  try {
    conn = await getConnection();

    const [rows]: any = await conn.query(
      "CALL GetSellAudit(?, ?, ?)",
      [
        from ? `${from} 00:00:00` : null,
        to ? `${to} 23:59:59` : null,
        search,
      ]
    );

    return NextResponse.json({
      success: true,
      data: rows[0],
    });

  } catch (err: any) {
    console.error("SELL AUDIT ERROR:", err);

    return NextResponse.json(
      {
        success: false,
        message: err.message,
      },
      { status: 500 }
    );

  } finally {
    conn?.release();
  }
}
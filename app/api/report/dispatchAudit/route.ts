import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET() {
  let conn: any;

  try {
    conn = await getConnection();

    const [rows]: any = await conn.query(
      "CALL GetDispatchAuditReport()"
    );

    return NextResponse.json({
      success: true,
      data: rows?.[0] || [],
    });

  } catch (error) {
    console.error("DISPATCH AUDIT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch dispatch audit report",
      },
      { status: 500 }
    );

  } finally {
    if (conn) conn.release();
  }
}
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query") || "";

    const [rows]: any = await pool.query(
      `
      SELECT DISTINCT pack_size
      FROM product_variant
      WHERE pack_size IS NOT NULL
        AND pack_size LIKE CONCAT('%', ?, '%')
      LIMIT 10
      `,
      [query]
    );

    return NextResponse.json({
      success: true,
      data: rows.map((r: any) => r.pack_size),
    });

  } catch (err: any) {
    console.error("PACK SIZE API ERROR:", err);

    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Server error",
      },
      { status: 500 }
    );
  }
}
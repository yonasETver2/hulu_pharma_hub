import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const result: any = await query(
      "SELECT * FROM Backup_Settings WHERE id = 1",
    );

    // ✅ safer extraction (handles mysql2 + pool wrappers)
    const rows = Array.isArray(result?.[0]) ? result[0] : result;

    return NextResponse.json(rows?.[0] || {});
  } catch (err: any) {
    console.error(err);

    return NextResponse.json({}, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const result: any = await query(
      "SELECT user_name, email_adress FROM sign_up WHERE user_type='admin' LIMIT 1",
    );

    const rows = Array.isArray(result?.[0]) ? result[0] : result;

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { error: "Admin not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ admin: rows[0] });
  } catch (err: any) {
    console.error("getAdmin error:", err);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 },
    );
  }
}
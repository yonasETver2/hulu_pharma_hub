import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sign_up_id = searchParams.get("sign_up_id");

    if (!sign_up_id) {
      return NextResponse.json(
        { error: "sign_up_id is required" },
        { status: 400 },
      );
    }

    const results: any = await query(
      "SELECT url_id FROM service_url WHERE sign_up_id = ?",
      [sign_up_id],
    );

    // ✅ safer extraction (handles mysql2 wrappers)
    const rows = Array.isArray(results?.[0]) ? results[0] : results;

    const urlIds = (rows || []).map((r: any) => Number(r.url_id));

    return NextResponse.json({ urlIds });
  } catch (err: any) {
    console.error("getUserMenu error:", err);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 },
    );
  }
}
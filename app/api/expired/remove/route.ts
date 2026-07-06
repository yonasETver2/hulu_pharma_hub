import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let conn;

  try {
    conn = await getConnection();

    const body = await req.json();
    const { batch_id, location, user_id } = body;

    if (!batch_id || !location) {
      return NextResponse.json(
        { error: "batch_id and location are required" },
        { status: 400 },
      );
    }

    await conn.query("CALL RemoveExpiredBatch(?,?,?)", [
      batch_id,
      location,
      user_id || null,
    ]);

    return NextResponse.json({
      success: true,
      message: "Batch removed successfully",
    });
  } catch (err: any) {
    console.error("REMOVE EXPIRED ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 },
    );
  } finally {
    // ✅ SAFE: prevents crash if conn was never created
    conn?.release();
  }
}
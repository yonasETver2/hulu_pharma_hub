import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { items, storemanId, workerId, requestId } = await req.json();

    // 🚨 basic validation (prevents accidental duplicate empty calls)
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, message: "Items are required" },
        { status: 400 },
      );
    }

    if (!storemanId || !workerId) {
      return NextResponse.json(
        { success: false, message: "Missing storeman or worker" },
        { status: 400 },
      );
    }

    // 🔥 CALL PROCEDURE
    const result: any = await query(`CALL CreateDispatchFIFO(?, ?, ?, ?, ?)`, [
      Number(storemanId),
      Number(workerId),
      requestId,
      Number(storemanId),
      JSON.stringify(items),
    ]);

    const reportId =
      result?.[0]?.[0]?.report_id ?? result?.[0]?.report_id ?? null;

    if (!reportId) {
      return NextResponse.json(
        {
          success: false,
          message: "Report created but ID not returned",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      reportId,
    });
  } catch (err: any) {
    console.error("Dispatch error:", err);

    // ✅ SQL SIGNAL (like your "Not enough stock")
    if (err?.code === "ER_SIGNAL_EXCEPTION") {
      return NextResponse.json(
        {
          success: false,
          message: err.sqlMessage || "Not enough stock",
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}

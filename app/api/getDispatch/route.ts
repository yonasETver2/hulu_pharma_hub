import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reportId = searchParams.get("reportId");

    if (!reportId) {
      return NextResponse.json(
        { success: false, message: "reportId is required" },
        { status: 400 },
      );
    }

    // CALL PROCEDURE
    const result: any = await query(
      "CALL GetDispatchReport(?)",
      [Number(reportId)],
    );

    /**
     * MySQL stored procedure result structure:
     * result[0] = first SELECT (report)
     * result[1] = second SELECT (items)
     */

    const reportRows = Array.isArray(result?.[0]) ? result[0] : [];
    const itemsRows = Array.isArray(result?.[1]) ? result[1] : [];

    if (!reportRows.length) {
      return NextResponse.json(
        { success: false, message: "Report not found" },
        { status: 404 },
      );
    }

    const report = reportRows[0];

    return NextResponse.json({
      success: true,
      ...report,
      items: itemsRows,
    });
  } catch (err: any) {
    console.error("getDispatch error:", err);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
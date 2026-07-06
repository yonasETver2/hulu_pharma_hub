import { query } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");

    const result: any = await query(
      "CALL GetAllNonDrugWithLastBatch(?)",
      [type]
    );

    const rows = result?.[0] ?? [];

    return NextResponse.json({
      success: true,
      data: rows,
    });

  } catch (error: any) {
    console.error("Error:", error);

    return NextResponse.json({
      success: false,
      message: error?.message || "Request failed",
    });
  }
}
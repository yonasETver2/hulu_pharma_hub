import { query } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const result: any = await query(
      "CALL GetAllDrugsWithVariant()"
    );

    const rows = result?.[0] ?? [];

    

    return NextResponse.json({
      success: true,
      data: rows,
    });

  } catch (error: any) {
    console.error("Error fetching drugs:", error);

    return NextResponse.json(
      {
        success: false,
        message: error?.message || "Failed to fetch drugs",
      },
      { status: 500 }
    );
  }
}
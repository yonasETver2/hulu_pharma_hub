import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ batch: string }> }
) {
  const { batch } = await params;

  if (!batch) {
    return NextResponse.json(
      { error: "Batch number is required" },
      { status: 400 }
    );
  }

  try {
    const sql = `CALL GetDrugDetailsByBatch(?)`;

    const result: any = await query(sql, [batch]);

    const drugData = result?.[0]?.[0] || null;

    if (!drugData) {
      return NextResponse.json(
        { error: "Drug not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(drugData);

  } catch (err: any) {
    console.error(err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
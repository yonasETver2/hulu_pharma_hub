import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const result: any = await query(
      `
      SELECT 
        r.request_id,
        r.product_id,
        r.quantity,
        r.status,
        r.request_date,
        p.name AS product_name,
        p.category
      FROM request r
      JOIN product p ON p.product_id = r.product_id
      ORDER BY r.request_date DESC
      `
    );

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("REQUEST FETCH ERROR:", err);

    return NextResponse.json(
      { error: "Failed to fetch requests" },
      { status: 500 }
    );
  }
}
import { query } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("query");

    if (!q) {
      return NextResponse.json([]);
    }

    const suppliers = await query(
      `
      SELECT 
        supplier_id,
        supplier_name,
        contact_person,
        phone,
        email,
        address
      FROM supplier 
      WHERE supplier_name LIKE ? 
      LIMIT 10
      `,
      [`%${q}%`]
    );

    return NextResponse.json(suppliers);

  } catch (err: any) {
    console.error("SUPPLIER SEARCH ERROR:", err);

    return NextResponse.json(
      { error: "Failed to fetch suppliers" },
      { status: 500 }
    );
  }
}
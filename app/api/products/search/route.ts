import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const search = req.nextUrl.searchParams.get("query");

    if (!search) {
      return NextResponse.json([]);
    }

    const result = await query(
      `SELECT product_id, name 
       FROM product 
       WHERE name LIKE ? 
       LIMIT 10`,
      [`%${search}%`]
    );

    return NextResponse.json(result || []);

  } catch (error: any) {
    console.error("Product search error:", error);

    return NextResponse.json(
      [],
      { status: 500 }
    );
  }
}
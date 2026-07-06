import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const searchQuery = url.searchParams.get("query") || "";

    if (!searchQuery) {
      return NextResponse.json([], { status: 200 });
    }

    const sql = "CALL GetBrandSuggestions(?)";
    const results: any = await query(sql, [searchQuery]);

    // MySQL stored procedure format → [[rows], meta]
    const suggestions = Array.isArray(results?.[0]) ? results[0] : [];

    return NextResponse.json(suggestions);

  } catch (err: any) {
    console.error("FAILED TO FETCH BRAND SUGGESTIONS:", err);

    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}
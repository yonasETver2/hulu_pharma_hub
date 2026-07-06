// app/api/get-available-stock/route.ts

import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let connection;

  try {
    connection = await getConnection();

    const { variantId } = await req.json();

    const [rows]: any = await connection.query(
      "CALL GetTotalStoreAvailableQuantityByVariant(?)",
      [variantId],
    );

    // ✅ correct column name
    const available =
      rows?.[0]?.[0]?.total_store_available_quantity ?? 0;

    console.log(available);

    return NextResponse.json({ available });
  } catch (err: any) {
    console.error(err);

    return NextResponse.json(
      { error: "Failed to fetch stock" },
      { status: 500 },
    );
  } finally {
    // ✅ SAFE release (prevents crash if connection failed)
    connection?.release();
  }
}
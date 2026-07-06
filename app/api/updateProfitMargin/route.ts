import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const items = body?.items;

    // -----------------------
    // VALIDATION
    // -----------------------
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Items array is required",
        },
        { status: 400 }
      );
    }

    // -----------------------
    // CLEAN & VALIDATE ITEMS
    // -----------------------
    const validItems = items.filter((item: any) => {
      const variant_id = Number(item.variant_id);
      const profit_percent = Number(item.profit_percent);

      return (
        Number.isInteger(variant_id) &&
        variant_id > 0 &&
        !isNaN(profit_percent)
      );
    });

    if (validItems.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "No valid items provided",
        },
        { status: 400 }
      );
    }

    // -----------------------
    // BULK UPSERT
    // -----------------------
    for (const item of validItems) {
      await query(
        `
        INSERT INTO profit_margin (variant_id, profit_percent)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE
          profit_percent = VALUES(profit_percent)
        `,
        [
          Number(item.variant_id),
          Number(item.profit_percent),
        ]
      );
    }

    return NextResponse.json({
      success: true,
      message: "Profit margins saved successfully",
    });

  } catch (error: any) {
    console.error("PROFIT MARGIN ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: error?.message || "Server error",
      },
      { status: 500 }
    );
  }
}
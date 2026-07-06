import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export async function POST(req: Request) {
  const conn = await getConnection();

  try {
    const session = await getServerSession(authOptions);
    const userID = session?.user?.id;

    if (!userID) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await req.json();

    const {
      batch_id,
      product_name,
      trade_name,
      to_pharmacy,
      quantity,
      new_price,
      source,
    } = body;

    // -----------------------
    // VALIDATION
    // -----------------------
    if (!batch_id) {
      return NextResponse.json(
        { success: false, message: "batch_id is required" },
        { status: 400 },
      );
    }

    if (!to_pharmacy?.trim()) {
      return NextResponse.json(
        { success: false, message: "to_pharmacy is required" },
        { status: 400 },
      );
    }

    const qty = Number(quantity);

    if (!qty || qty <= 0) {
      return NextResponse.json(
        { success: false, message: "quantity must be greater than 0" },
        { status: 400 },
      );
    }

    if (!["STORE", "DISPENSARY"].includes(source)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid source",
        },
        { status: 400 },
      );
    }

    const params = [
      Number(batch_id),
      product_name ?? null,
      trade_name ?? null,
      to_pharmacy.trim(),
      qty,
      Number(new_price ?? 0),
      source,
      userID,
    ];

    // -----------------------
    // CALL PROCEDURE
    // -----------------------
    await conn.query(
      "CALL TransferToExternalPharmacy(?, ?, ?, ?, ?, ?, ?, ?)",
      params,
    );

    return NextResponse.json({
      success: true,
      message: "Transfer completed successfully",
    });
  } catch (err: any) {
    console.error("TRANSFER ERROR:", err);

    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Internal server error",
      },
      { status: 500 },
    );
  } finally {
    // 🔥 IMPORTANT (prevents MySQL sleep connections)
    conn.release();
  }
}

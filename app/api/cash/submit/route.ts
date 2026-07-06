import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const connection = await getConnection();

  try {
    const body = await req.json();
    const { cashier_id, total } = body;

    if (!cashier_id) {
      return NextResponse.json(
        { success: false, message: "Cashier ID required" },
        { status: 400 }
      );
    }

    if (total === undefined || total === null) {
      return NextResponse.json(
        { success: false, message: "Total is required" },
        { status: 400 }
      );
    }

    // 🔥 transaction start (unchanged logic)
    await connection.beginTransaction();

    await connection.execute(
      `
      INSERT INTO cash_closing (cashier_id, total_amount, report_date)
      VALUES (?, ?, CURDATE())
      ON DUPLICATE KEY UPDATE total_amount = VALUES(total_amount)
      `,
      [cashier_id, total]
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message: "Cash submitted successfully",
    });

  } catch (err: any) {
    // 🔥 safe rollback (only if transaction started)
    try {
      await connection.rollback();
    } catch (_) {
      // ignore rollback errors
    }

    console.error(err);

    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );

  } finally {
    // 🔥 ALWAYS release connection (prevents pool exhaustion)
    connection.release();
  }
}
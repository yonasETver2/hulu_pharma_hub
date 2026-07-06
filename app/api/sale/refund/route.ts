// app/api/sale/refund/route.ts

import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export async function POST(req: Request) {
  let conn: any;

  try {
    conn = await getConnection();

    const session = await getServerSession(authOptions);
    const userID = session?.user?.id;

    const { sale_id, report_id } = await req.json();

    await conn.beginTransaction();

    // 1. Get sold items
    const [items]: any = await conn.query(
      `
      SELECT 
        batch_id,
        quantity,
        unit_price
      FROM dispensary_item
      WHERE sale_id = ?
      `,
      [sale_id],
    );

    if (!items.length) {
      await conn.rollback();

      return NextResponse.json({
        success: false,
        message: "No items found for this sale",
      });
    }

    let totalRefund = 0;

    // 2. Return quantity back to dispatch_item
    for (const item of items) {
      totalRefund += Number(item.quantity) * Number(item.unit_price);

      const [existing]: any = await conn.query(
        `
        SELECT dispatch_item_id, quantity
        FROM dispatch_item
        WHERE batch_id = ?
        LIMIT 1
        `,
        [item.batch_id],
      );

      if (existing.length > 0) {
        await conn.query(
          `
          UPDATE dispatch_item
          SET quantity = quantity + ?
          WHERE dispatch_item_id = ?
          `,
          [item.quantity, existing[0].dispatch_item_id],
        );
      } else {
        await conn.query(
          `
          INSERT INTO dispatch_item
          (report_id, batch_id, quantity)
          VALUES (?, ?, ?)
          `,
          [report_id || 1, item.batch_id, item.quantity],
        );
      }
    }

    // 3. Mark sale refunded
    await conn.query(
      `
      UPDATE sale
      SET status = 'refunded'
      WHERE sale_id = ?
      `,
      [sale_id],
    );

    // 4. Save refund record
    await conn.query(
      `
      INSERT INTO refund
      (sale_id, amount, refunded_by, reason)
      VALUES (?, ?, ?, ?)
      `,
      [sale_id, totalRefund, userID, "Full refund"],
    );

    await conn.commit();

    return NextResponse.json({
      success: true,
      refund_amount: totalRefund,
    });

  } catch (err: any) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {}
    }

    return NextResponse.json(
      {
        success: false,
        error: err.message || "Refund failed",
      },
      { status: 500 },
    );

  } finally {
    if (conn) {
      conn.release();
    }
  }
}
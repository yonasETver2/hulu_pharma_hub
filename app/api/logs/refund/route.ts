import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET() {
  let conn;

  try {
    conn = await getConnection();

    const [rows] = await conn.query(
      `
      SELECT 
        r.refund_id,
        r.sale_id,
        r.amount,
        r.reason,
        r.refund_date,
        r.refunded_by,
        u.user_name AS refunded_by_name,

        di.quantity AS refunded_quantity,
        di.unit_price,

        p.name AS product_name,
        tn.trade_name AS trade_name,

        pv.dosage_form,
        pv.type AS product_type,
        pv.pack_size AS specification,

        pm.profit_percent,

        -- 🔥 PROFIT CALCULATION
        (di.quantity * di.unit_price * (pm.profit_percent / 100)) AS profit_amount

      FROM refund r

      LEFT JOIN sign_up u 
        ON u.sign_up_id = r.refunded_by

      LEFT JOIN dispensary_item di 
        ON di.sale_id = r.sale_id

      LEFT JOIN batch b 
        ON b.batch_id = di.batch_id

      LEFT JOIN product_variant pv 
        ON pv.variant_id = b.variant_id

      LEFT JOIN product p 
        ON p.product_id = pv.product_id

      LEFT JOIN trade_name tn 
        ON tn.trade_id = pv.trade_id

      LEFT JOIN profit_margin pm 
        ON pm.variant_id = pv.variant_id

      ORDER BY r.refund_date DESC
      `
    );

    return NextResponse.json({
      success: true,
      data: rows,
    });

  } catch (err) {
    console.error("Refund log error:", err);

    return NextResponse.json({
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
    });

  } finally {
    if (conn) conn.release();
  }
}
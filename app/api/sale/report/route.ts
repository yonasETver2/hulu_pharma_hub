// app/api/sale/report/route.ts

import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  let connection: any;

  try {
    connection = await getConnection();

    const url = new URL(req.url);

    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");

    let sql = `
      SELECT 
        s.sale_id,
        s.sale_date,
        s.cashier,
        s.status,

        di.dispensary_item_id,
        di.batch_id,
        di.quantity,
        di.unit_price,

        p.product_id,
        p.name AS product_name,
        p.item_type,

        tn.trade_name,

        pv.type,
        pv.dosage_form,
        pv.pack_size AS specification,

        b.batch_number,
        b.expiry_date,

        dp.payment_type,
        dp.total_amount

      FROM sale s

      JOIN dispensary_item di 
        ON di.sale_id = s.sale_id

      JOIN batch b 
        ON b.batch_id = di.batch_id

      JOIN product_variant pv 
        ON pv.variant_id = b.variant_id

      JOIN product p 
        ON p.product_id = pv.product_id

      LEFT JOIN trade_name tn
        ON tn.trade_id = pv.trade_id

      LEFT JOIN dispensarypayment dp 
        ON dp.sale_id = s.sale_id

      WHERE s.status IN ('completed', 'partial_refund')
    `;

    const params: any[] = [];

    if (from && to) {
      sql += ` AND DATE(s.sale_date) BETWEEN ? AND ? `;
      params.push(from, to);
    } else if (from) {
      sql += ` AND DATE(s.sale_date) >= ? `;
      params.push(from);
    } else if (to) {
      sql += ` AND DATE(s.sale_date) <= ? `;
      params.push(to);
    }

    sql += ` ORDER BY s.sale_date DESC`;

    const [rows]: any = await connection.execute(sql, params);

    return NextResponse.json({
      success: true,
      data: rows,
    });

  } catch (err: any) {
    console.error("SALE REPORT ERROR:", err);

    return NextResponse.json(
      {
        success: false,
        message: err.message || "Server error",
      },
      { status: 500 },
    );

  } finally {
    if (connection) {
      connection.release();
    }
  }
}
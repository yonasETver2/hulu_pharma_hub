import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  let conn;

  try {
    conn = await getConnection();

    const { searchParams } = new URL(req.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");

    // 🟢 DISPENSARY SALES (Top selling products)
    const [rows]: any = await conn.query(
      `
      SELECT 
        p.name,
        SUM(di.quantity) AS total_sold

      FROM dispensary_item di

      INNER JOIN batch b 
        ON b.batch_id = di.batch_id

      INNER JOIN product_variant pv 
        ON pv.variant_id = b.variant_id

      INNER JOIN product p 
        ON p.product_id = pv.product_id

      INNER JOIN sale s 
        ON s.sale_id = di.sale_id

      WHERE s.status = 'completed'
        AND (? IS NULL OR s.sale_date >= ?)
        AND (? IS NULL OR s.sale_date <= ?)

      GROUP BY p.product_id

      ORDER BY total_sold DESC

      LIMIT 10
      `,
      [from || null, from || null, to || null, to || null],
    );

    return NextResponse.json(rows);

  } catch (err: any) {
    console.error("SALES CHART ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );

  } finally {
    conn?.release();
  }
}
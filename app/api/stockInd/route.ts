import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  let conn: any;

  try {
    conn = await getConnection();

    const [rows]: any = await conn.query(`
      WITH stock_sum AS (
        SELECT 
          batch_id,
          SUM(quantity) AS total_stock_in
        FROM stock
        GROUP BY batch_id
      ),

      dispatch_sum AS (
        SELECT 
          di.batch_id,
          SUM(di.quantity) AS total_dispatched
        FROM dispatch_item di
        JOIN dispatch_report dr
          ON dr.report_id = di.report_id
        WHERE dr.status = 'verified'
        GROUP BY di.batch_id
      ),

      variant_stock AS (
        SELECT
          b.variant_id,

          SUM(
            IFNULL(ss.total_stock_in, 0)
            - IFNULL(ds.total_dispatched, 0)
          ) AS total_stock

        FROM batch b

        LEFT JOIN stock_sum ss
          ON ss.batch_id = b.batch_id

        LEFT JOIN dispatch_sum ds
          ON ds.batch_id = b.batch_id

        GROUP BY b.variant_id
      )

      SELECT
        p.product_id,
        p.name AS product_name,

        tn.trade_id,
        tn.trade_name,

        pv.variant_id,
        pv.type AS drug_type,
        pv.dosage_form,
        pv.pack_size,

        vs.total_stock

      FROM variant_stock vs

      JOIN product_variant pv
        ON vs.variant_id = pv.variant_id

      JOIN product p
        ON pv.product_id = p.product_id

      JOIN trade_name tn
        ON pv.trade_id = tn.trade_id

      WHERE vs.total_stock > 0

      ORDER BY vs.total_stock ASC
    `);

    return NextResponse.json(rows);

  } catch (error: any) {
    console.error("STOCK FETCH ERROR:", error);

    return NextResponse.json(
      { error: "Failed to fetch stock" },
      { status: 500 }
    );

  } finally {
    if (conn) {
      try {
        conn.release();
      } catch (e) {
        console.error("Release error:", e);
      }
    }
  }
}
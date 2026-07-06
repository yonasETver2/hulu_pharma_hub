import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const connection = await getConnection();

  try {
    // 1. Get reports
    const [reports]: any = await connection.query(`
  SELECT 
    dr.report_id,
    dr.created_at,
    dr.verified_at AS dispatched_date,
    dr.status,

    dr.storeman_id,
    dr.worker_id,

    sm.user_name AS storeman_name,
    wm.user_name AS worker_name

  FROM dispatch_report dr
  LEFT JOIN sign_up sm ON sm.sign_up_id = dr.storeman_id
  LEFT JOIN sign_up wm ON wm.sign_up_id = dr.worker_id

  WHERE dr.status = 'pending'
  ORDER BY dr.created_at DESC
`);
    if (reports.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    const reportIds = reports.map((r: any) => r.report_id);

    // 2. Get items with correct joins
    const [items]: any = await connection.query(
      `
      SELECT 
        di.report_id,
        di.quantity,
        di.batch_id,

        p.name AS product_name,
        tn.trade_name,
        pv.dosage_form

      FROM dispatch_item di
      JOIN batch b ON b.batch_id = di.batch_id
      JOIN product_variant pv ON pv.variant_id = b.variant_id
      JOIN product p ON p.product_id = pv.product_id
      JOIN trade_name tn ON tn.trade_id = pv.trade_id

      WHERE di.report_id IN (?)
      `,
      [reportIds]
    );

    // 3. Group items per report
    const grouped = reports.map((r: any) => ({
      ...r,
      items: items.filter((i: any) => i.report_id === r.report_id),
    }));

    return NextResponse.json({ success: true, data: grouped });
  } catch (err) {
    console.error("Dispatch list API error:", err);

    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
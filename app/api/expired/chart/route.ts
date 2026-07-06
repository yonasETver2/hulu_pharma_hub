import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  let conn: any;

  try {
    conn = await getConnection();

    const { searchParams } = new URL(req.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");

    // =========================
    // CALL PROCEDURE
    // =========================
    const [procRows]: any = await conn.query("CALL GetExpiredDrugReport()");

    // FIX: flatten MySQL procedure result
    const raw = procRows?.[0] || [];

    const current = raw.map((r: any) => {
      const qty = Number(r.total_quantity) || 0;
      const loss = Number(r.loss_value) || 0;

      return {
        product_name: r.product_name ?? "-",
        trade_name: r.trade_name ?? "-",
        drug_type: r.drug_type ?? "-",
        dosage_form: r.dosage_form ?? "-",
        specification: r.specification ?? "-",

        location: r.location ?? "-",
        total_quantity: qty,
        loss_value: loss * qty,
      };
    });

    // =========================
    // LOG (OPTIONAL FILTER)
    // =========================
    let logQuery = `
      SELECT 
        DATE(removed_at) as date,
        quantity,
        loss_value,
        location
      FROM expired_stock_log
      WHERE 1=1
    `;

    const params: any[] = [];

    if (from) {
      logQuery += " AND DATE(removed_at) >= ?";
      params.push(from);
    }

    if (to) {
      logQuery += " AND DATE(removed_at) <= ?";
      params.push(to);
    }

    const [logRows]: any = await conn.query(logQuery, params);

    const removed = logRows.map((r: any) => {
      const loss = Number(r.loss_value) || 0;
      const qty = Number(r.quantity) || 0;

      return {
        product_name: "REMOVED STOCK",
        location: r.location ?? "-",
        total_quantity: qty,
        loss_value: loss * qty,
      };
    });

    // =========================
    // MERGE
    // =========================
    const merged = [...current, ...removed];

    return NextResponse.json(merged);

  } catch (err: any) {
    console.error("EXPIRY API ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );

  } finally {
    if (conn) conn.release();
  }
}
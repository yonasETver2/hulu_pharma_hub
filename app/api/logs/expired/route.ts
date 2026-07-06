import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET(req: Request) {
  let connection;

  try {
    connection = await getConnection();

    const { searchParams } = new URL(req.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");

    let filter = "";
    const params: any[] = [];

    if (from && to) {
      filter = "WHERE e.removed_at BETWEEN ? AND ?";
      params.push(`${from} 00:00:00`, `${to} 23:59:59`);
    }

    const [rows]: any = await connection.query(
      `
      SELECT 
        e.id,
        e.quantity,
        e.loss_value,
        e.reason,
        e.location,
        e.removed_at,

        b.batch_number,
        b.expiry_date,

        p.name AS product_name,

        tn.trade_name AS trade_name,
        pv.pack_size AS specification,
        pv.dosage_form,
        pv.type AS drug_type,

        u.user_name AS removed_by_name

      FROM expired_stock_log e
      JOIN batch b ON e.batch_id = b.batch_id
      JOIN product_variant pv ON e.variant_id = pv.variant_id
      JOIN product p ON pv.product_id = p.product_id
      JOIN trade_name tn ON pv.trade_id = tn.trade_id
      LEFT JOIN sign_up u ON e.removed_by = u.sign_up_id

      ${filter}

      ORDER BY e.removed_at DESC
      `,
      params
    );

    return NextResponse.json(rows);
  } catch (err: any) {
    console.error("EXPIRED LOG ERROR:", err);

    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  } finally {
    connection?.release();
  }
}
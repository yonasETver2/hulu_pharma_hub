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
      filter = "WHERE t.created_at BETWEEN ? AND ?";
      params.push(`${from} 00:00:00`, `${to} 23:59:59`);
    }

    const [rows]: any = await connection.query(
      `
  SELECT 
    t.transfer_id,
    t.product_name,
    t.trade_name AS transfer_trade_name,

    tn.trade_name AS real_trade_name,

    pv.dosage_form,
    pv.type AS drug_type,
    pv.pack_size AS specification,

    t.to_pharmacy,
    t.quantity,
    t.unit_price,
    t.reason,
    t.source,
    t.created_at,

    b.batch_number,
    b.expiry_date,

    u.user_name AS created_by_name

  FROM external_transfer t
  JOIN batch b ON t.batch_id = b.batch_id
  JOIN product_variant pv ON t.variant_id = pv.variant_id
  JOIN trade_name tn ON pv.trade_id = tn.trade_id
  LEFT JOIN sign_up u ON t.created_by = u.sign_up_id

  ${filter}

  ORDER BY t.created_at DESC
  `,
      params,
    );

    return NextResponse.json(rows);
  } catch (err) {
    console.error("EXTERNAL TRANSFER ERROR:", err);

    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  } finally {
    if (connection) connection.release();
  }
}

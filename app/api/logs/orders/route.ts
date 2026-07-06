import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET(req: Request) {
  let connection;

  try {
    connection = await getConnection();

    const { searchParams } = new URL(req.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const params: any[] = [];
    let where = "";

    if (from && to) {
      where = "WHERE o.created_at BETWEEN ? AND ?";
      params.push(from, to);
    } else if (from) {
      where = "WHERE o.created_at >= ?";
      params.push(from);
    } else if (to) {
      where = "WHERE o.created_at <= ?";
      params.push(to);
    }

    const [rows]: any = await connection.query(
      `
      SELECT 
        o.id AS order_id,
        o.created_at,

        oi.id AS item_id,
        oi.row_id,
        oi.name,
        oi.brand_name,
        oi.quantity,

        p.item_type,
        p.specification,
        pv.dosage_form,
        pv.type AS drug_type

      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN product_variant pv ON pv.variant_id = oi.row_id
      LEFT JOIN product p ON p.product_id = pv.product_id

      ${where}
      ORDER BY o.id DESC
      `,
      params
    );

    const map = new Map<number, any>();

    for (const row of rows) {
      if (!map.has(row.order_id)) {
        map.set(row.order_id, {
          id: row.order_id,
          created_at: row.created_at,
          items: [],
        });
      }

      if (row.item_id) {
        map.get(row.order_id).items.push({
          id: row.item_id,
          row_id: row.row_id,
          name: row.name,
          brand_name: row.brand_name,
          quantity: row.quantity,
          item_type: row.item_type,
          dosage_form: row.dosage_form,
          drug_type: row.drug_type,
          specification: row.specification,
        });
      }
    }

    return NextResponse.json(Array.from(map.values()));

  } catch (err) {
    console.error("ORDER FETCH ERROR:", err);

    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );

  } finally {
    if (connection) connection.release();
  }
}
import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function POST(req: Request) {
  let connection;

  try {
    connection = await getConnection();

    const body = await req.json();
    const { items } = body;

    if (!items || !items.length) {
      return NextResponse.json(
        { success: false, message: "No items" },
        { status: 400 }
      );
    }

    // 1. create order
    const [orderResult]: any = await connection.query(
      "INSERT INTO orders (created_at) VALUES (NOW())"
    );

    const orderId = orderResult.insertId;

    // 2. insert items
    const values = items.map((item: any) => [
      orderId,
      item.rowId,
      item.name,
      item.brandName,
      item.quantity,
    ]);

    await connection.query(
      `INSERT INTO order_items 
       (order_id, row_id, name, brand_name, quantity)
       VALUES ?`,
      [values]
    );

    return NextResponse.json({
      success: true,
      orderId,
    });

  } catch (err) {
    console.error(err);

    return NextResponse.json(
      {
        success: false,
        message: "Server error",
      },
      { status: 500 }
    );

  } finally {
    if (connection) connection.release();
  }
}
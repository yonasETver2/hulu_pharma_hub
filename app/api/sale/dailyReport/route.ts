import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  let connection: any;

  try {
    connection = await getConnection();

    const url = new URL(req.url);
    const date =
      url.searchParams.get("date") ||
      new Date().toISOString().split("T")[0];

    const [rows]: any = await connection.execute(
      `
      SELECT 
        dp.payment_type AS method,
        dp.total_amount AS total,
        s.sale_id,
        s.sale_date,
        s.cashier
      FROM dispensarypayment dp
      INNER JOIN sale s ON s.sale_id = dp.sale_id
      WHERE DATE(s.sale_date) = ?
      ORDER BY s.sale_date DESC
      `,
      [date]
    );

    return NextResponse.json({
      success: true,
      data: rows,
    });

  } catch (err: any) {
    console.error(err);

    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );

  } finally {
    if (connection) {
      connection.release();
    }
  }
}
import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const connection = await getConnection();

  try {
    const url = new URL(req.url);
    const cashierId = url.searchParams.get("cashier_id");

    const [rows]: any = await connection.execute(
      `
      SELECT 
        SUM(total_amount) AS total
      FROM dispensarypayment dp
      INNER JOIN sale s ON s.sale_id = dp.sale_id
      WHERE DATE(s.sale_date) = CURDATE()
      ${cashierId ? "AND s.cashier = ?" : ""}
      `,
      cashierId ? [cashierId] : []
    );

    return NextResponse.json({
      success: true,
      total: rows[0]?.total || 0,
    });

  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        message: err.message,
      },
      { status: 500 }
    );

  } finally {
    // 🔥 ALWAYS release connection safely
    connection.release();
  }
}
import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let conn;

  try {
    conn = await getConnection();

    // ✅ get global reminder value
    const body = await req.json();
    const unpaidDays = body?.unpaidDays ?? 7;

    const [rows]: any = await conn.query(
      `
      SELECT
        sp.stock_payment_id,
        s.supplier_name AS supplier,
        sp.check_pay_date AS endDate,
        sp.total_payment,
        sp.paid_amount,
        DATEDIFF(sp.check_pay_date, CURDATE()) AS remainingDays
      FROM stockpayment sp
      LEFT JOIN batch b ON b.batch_id = sp.batch_id
      LEFT JOIN supplier s ON s.supplier_id = sp.supplier_id
      WHERE
        sp.check_pay_date IS NOT NULL
        AND sp.paid_amount < sp.total_payment
        AND DATEDIFF(sp.check_pay_date, CURDATE()) <= ?
        AND DATEDIFF(sp.check_pay_date, CURDATE()) >= 0
      ORDER BY sp.check_pay_date ASC
      `,
      [unpaidDays],
    );

    const data = rows.map((r: any) => ({
      id: r.stock_payment_id,
      supplier: r.supplier || "-",
      endDate: r.endDate,
      remainingDate: r.remainingDays,
      amount: Number(r.total_payment || 0),
      paid: Number(r.paid_amount || 0),
    }));

    return NextResponse.json(data);
  } catch (err) {
    console.error(err);
    return NextResponse.json([]);
  } finally {
    if (conn) conn.release();
  }
}

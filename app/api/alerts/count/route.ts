import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const conn = await getConnection();

  try {
    // =========================
    // 1. EXPIRED STOCK
    // =========================
    const [expiredRows]: any = await conn.query(`
      SELECT COUNT(*) AS count
      FROM batch
      WHERE expiry_date IS NOT NULL
      AND expiry_date < CURDATE()
    `);

    // =========================
    // 2. UNPAID CHECKS (due within 7 days OR overdue)
    // =========================
    const [unpaidRows]: any = await conn.query(`
      SELECT COUNT(*) AS count
      FROM stockpayment
      WHERE paid_amount < total_payment
      AND check_pay_date IS NOT NULL
      AND (
        DATEDIFF(check_pay_date, CURDATE()) BETWEEN 0 AND 7
        OR check_pay_date < CURDATE()
      )
    `);

    // =========================
    // 3. LONG NO SELL (NO SALE IN LAST 30 DAYS)
    // =========================
    const [longNoSellRows]: any = await conn.query(`
      SELECT COUNT(DISTINCT pv.variant_id) AS count
      FROM product_variant pv
      WHERE NOT EXISTS (
        SELECT 1
        FROM batch b
        JOIN dispensary_item di ON di.batch_id = b.batch_id
        JOIN sale s ON s.sale_id = di.sale_id
        WHERE b.variant_id = pv.variant_id
          AND s.sale_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      )
    `);

    // =========================
    // RESPONSE
    // =========================
    return NextResponse.json({
      expired: Number(expiredRows?.[0]?.count || 0),
      unpaid: Number(unpaidRows?.[0]?.count || 0),
      longNoSell: Number(longNoSellRows?.[0]?.count || 0),
    });
  } catch (error) {
    console.error("Alert API Error:", error);

    return NextResponse.json(
      {
        expired: 0,
        unpaid: 0,
        longNoSell: 0,
        error: "Failed to load alerts",
      },
      { status: 500 },
    );
  } finally {
    conn.release();
  }
}

import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  let connection: any;

  try {
    connection = await getConnection();

    // 1️⃣ Get pending dispatch reports
    const [reports]: any = await connection.query(`
      SELECT 
        report_id,
        created_at,
        storeman_id,
        worker_id,
        location,
        status,
        request_id
      FROM dispatch_report
      WHERE status = 'pending'
      ORDER BY created_at DESC
    `);

    if (!reports.length) {
      return NextResponse.json({
        success: true,
        data: [],
        message: "No pending dispatch found",
      });
    }

    // 2️⃣ Get all items for those reports
    const reportIds = reports.map((r: any) => r.report_id);

    const [items]: any = await connection.query(
      `
      SELECT 
        dispatch_item_id,
        report_id,
        batch_id,
        quantity
      FROM dispatch_item
      WHERE report_id IN (?)
      `,
      [reportIds],
    );

    // 3️⃣ Group items by report_id
    const grouped = reports.map((report: any) => ({
      ...report,
      items: items.filter((item: any) => item.report_id === report.report_id),
    }));

    return NextResponse.json({
      success: true,
      data: grouped,
    });
  } catch (err: any) {
    console.error("Pending dispatch error:", err);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch pending dispatch",
      },
      { status: 500 },
    );
  } finally {
    if (connection) connection.release();
  }
}

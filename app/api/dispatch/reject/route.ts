import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let connection: any;

  try {
    connection = await getConnection();

    const { report_id } = await req.json();

    if (!report_id) {
      return NextResponse.json({
        success: false,
        message: "Missing report_id",
      });
    }

    // 1. Check status
    const [rows]: any = await connection.query(
      `SELECT status FROM dispatch_report WHERE report_id = ?`,
      [report_id]
    );

    if (!rows.length) {
      return NextResponse.json({
        success: false,
        message: "Report not found",
      });
    }

    if (rows[0].status !== "pending") {
      return NextResponse.json({
        success: false,
        message: "Only pending can be rejected",
      });
    }

    // 2. Update status
    await connection.query(
      `UPDATE dispatch_report 
       SET status = 'rejected',
           verified_at = NOW()
       WHERE report_id = ?`,
      [report_id]
    );

    return NextResponse.json({
      success: true,
      message: "Rejected successfully (stock auto restored via query logic)",
    });

  } catch (err) {
    console.error(err);

    return NextResponse.json({
      success: false,
      message: "Server error",
    });

  } finally {
    if (connection) connection.release();
  }
}
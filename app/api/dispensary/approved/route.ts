import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  let connection: any;

  try {
    connection = await getConnection();

    // ✅ CALL stored procedure
    const [rows]: any = await connection.query("CALL GetDispensaryStock()");

    // ⚠️ MySQL stored procedure result is nested
    const result = rows[0] || [];

    // ✅ SAFE parsing (handles string OR object OR null)
    const parsed = result.map((item: any) => {
      let batches = item.batches;

      // If string → parse JSON
      if (typeof batches === "string") {
        try {
          batches = JSON.parse(batches);
        } catch (e) {
          console.warn("Invalid JSON in batches:", batches);
          batches = [];
        }
      }

      return {
        ...item,
        batches: Array.isArray(batches) ? batches : [],
      };
    });

    return NextResponse.json({
      success: true,
      data: parsed,
    });
  } catch (error: any) {
    console.error("Dispensary API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch data",
        error: error.message,
      },
      { status: 500 },
    );
  } finally {
    if (connection) connection.release();
  }
}

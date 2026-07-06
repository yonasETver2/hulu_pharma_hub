import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET() {
  let connection;

  try {
    connection = await getConnection();

    const [rows] = await connection.query(`
      SELECT 
        supplier_id,
        supplier_name,
        contact_person,
        phone,
        email,
        address,
        created_at
      FROM supplier
      ORDER BY supplier_name ASC
    `);

    return NextResponse.json({
      success: true,
      suppliers: rows,
    });
  } catch (error) {
    console.error("Supplier fetch error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch suppliers",
      },
      { status: 500 }
    );
  } finally {
    if (connection) connection.release();
  }
}
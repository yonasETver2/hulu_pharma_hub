import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let connection;

  try {
    connection = await getConnection();

    const { requests } = await req.json();

    if (!Array.isArray(requests) || requests.length === 0) {
      return NextResponse.json({
        success: false,
        message: "No request data",
      });
    }

    await connection.beginTransaction();

    for (const r of requests) {
      if (!r.product_id || r.quantity <= 0) {
        await connection.rollback();

        return NextResponse.json({
          success: false,
          message: "Invalid data",
        });
      }

      await connection.execute(
        `INSERT INTO request (product_id, quantity)
         VALUES (?, ?)`,
        [r.product_id, r.quantity]
      );
    }

    await connection.commit();

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error(err);

    if (connection) {
      try {
        await connection.rollback();
      } catch {}
    }

    return NextResponse.json({
      success: false,
      message: "Server error",
    });

  } finally {
    connection?.release();
  }
}
import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function POST(req: Request) {
  let connection;

  try {
    connection = await getConnection();

    const { batch_number } = await req.json();

    if (!batch_number) {
      return NextResponse.json(
        { success: false, message: "batch_number is required" },
        { status: 400 },
      );
    }

    const [rows]: any = await connection.query("CALL GetPriceByVariantId(?)", [
      batch_number,
    ]);

    const result = rows?.[0]?.[0]; // MySQL stored procedure structure
    //console.log(result)

    if (!result) {
      return NextResponse.json({
        success: false,
        message: "No product found",
      });
    }

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 },
    );
  } finally {
    if (connection) connection.release();
  }
}

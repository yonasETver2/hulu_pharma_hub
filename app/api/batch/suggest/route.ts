import { getConnection } from "@/lib/db";
import { RowDataPacket } from "mysql2";

type BatchSuggestion = RowDataPacket & {
  variant_id: number;
  product_name: string;
  trade_name: string;
  dosage_form: string | null;
  type: string | null;
  specification: string | null;
};

export async function POST(req: Request) {
  let conn;

  try {
    const body = await req.json().catch(() => null);

    if (!body?.input) {
      return Response.json({ success: false, data: [] });
    }

    conn = await getConnection();

    const [rows]: any = await conn.query("CALL SearchVariantSuggestion(?)", [
      body.input,
    ]);

    const result = Array.isArray(rows?.[0]) ? rows[0] : rows;

    //console.log(result);
    return Response.json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error(err);

    return Response.json({
      success: false,
      data: [],
    });
  } finally {
    // 🔥 THIS FIXES YOUR MYSQL SLOWDOWN
    if (conn) conn.release();
  }
}

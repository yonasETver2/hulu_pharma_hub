import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function POST(req: Request) {
  const conn = await getConnection();

  try {
    const body = await req.json();
    const longNoSellDays = body?.longNoSellDays ?? 30;

    const [rows]: any = await conn.query(
      "CALL GetLongNoSellDrugs(?)",
      [longNoSellDays]
    );

    const data = rows[0];

    const formatted = data.map((r: any) => {
      const exDate = new Date(r.exDate);
      const today = new Date();

      return {
        // 🔥 IMPORTANT UNIQUE KEYS
        batch_id: r.batch_id,
        variant_id: r.variant_id,

        // 🔥 split by location (we keep both, UI will split)
        storeQuantity: Number(r.storeQuantity ?? 0),
        dispensaryQuantity: Number(r.dispensaryQuantity ?? 0),

        name: r.name,
        tradeName: r.trade_name,
        drugType: r.drug_type,
        dosageForm: r.dosage_form,
        batchNumber: r.batch_number,
        specification: r.specification || "-",

        days: Number(r.days),
        stockedDate: r.stockedDate,
        exDate: r.exDate,

        dayRemaining: Math.max(
          0,
          Math.floor((exDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        ),

        price: Number(r.price || 0),
      };
    });

    return NextResponse.json(formatted);
  } catch (err) {
    console.error(err);
    return NextResponse.json([]);
  } finally {
    conn.release();
  }
}
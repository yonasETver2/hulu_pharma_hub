// app/api/stockIn/update/route.ts
import { NextResponse } from "next/server";
import { query } from "@/lib/db";

// Helper: convert undefined → null
const normalize = (value: any) => (value === undefined ? null : value);

// Helper: convert date → YYYY-MM-DD
const formatDateForMySQL = (date: any) => {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;

  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");

  return `${yyyy}-${mm}-${dd}`;
};

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      p_batch_number,
      p_product_name,
      p_brand_name,
      p_category,
      p_type,
      p_dosage_form,
      p_specification,
      p_prescription,

      p_supplier_name,
      p_contact_person,
      p_phone,
      p_email,
      p_address,

      p_quantity,
      p_price_per_pack,
      p_packaging,
      p_stocked_date,
      p_expiry_date,

      p_payment_type,
      p_total_payment,
      p_paid_amount,
      p_check_date,
      p_notes,
    } = body;

    const sql = `CALL UpdateDrugByBatch(
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )`;

    await query(sql, [
      normalize(p_batch_number),
      normalize(p_product_name),
      normalize(p_brand_name),
      normalize(p_category),
      normalize(p_type),
      normalize(p_dosage_form),
      normalize(p_specification),
      normalize(p_prescription ? 1 : 0),

      normalize(p_supplier_name),
      normalize(p_contact_person),
      normalize(p_phone),
      normalize(p_email),
      normalize(p_address),

      normalize(p_quantity),
      normalize(p_packaging),
      normalize(p_price_per_pack),
      normalize(formatDateForMySQL(p_stocked_date)),
      normalize(formatDateForMySQL(p_expiry_date)),

      normalize(p_payment_type),
      normalize(p_total_payment),
      normalize(p_paid_amount),
      normalize(formatDateForMySQL(p_check_date)),
      normalize(p_notes),
    ]);

    return NextResponse.json({
      success: true,
    });

  } catch (err: any) {
    console.error("Failed to update stock:", err);

    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Server error",
      },
      { status: 500 }
    );
  }
}
import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/authOptions";
import { getServerSession } from "next-auth";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userID = session?.user?.id;

  if (!userID) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let connection;

  try {
    connection = await getConnection();

    const body = await req.json();

    const {
      product_name,
      trade_name,
      batch_number,
      expiryDate,
      quantity,
      packaging,
      price_per_pack,
      supplier_name,
      contact_person,
      phone,
      email,
      address,
      payment_type,
      total_payment,
      paid_amount,
    } = body;

    const check_pay_date =
      body.check_pay_date && body.check_pay_date !== ""
        ? body.check_pay_date
        : null;

    await connection.beginTransaction();

    await connection.query(
      "CALL AddNewBatchFull(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [
        product_name,
        trade_name,
        batch_number,
        expiryDate,
        quantity,
        packaging,
        price_per_pack,
        userID,
        supplier_name,
        contact_person,
        phone,
        email,
        address,
        payment_type,
        total_payment,
        paid_amount,
        check_pay_date,
      ],
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message: "Batch added successfully",
    });

  } catch (err: any) {
    console.error("Add batch error:", err);

    try {
      if (connection) await connection.rollback();
    } catch {}

    return NextResponse.json(
      { success: false, error: "Failed to add batch" },
      { status: 500 },
    );

  } finally {
    if (connection) connection.release();
  }
}

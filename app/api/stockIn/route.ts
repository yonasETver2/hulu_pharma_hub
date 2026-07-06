import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let connection: any;

  try {
    connection = await getConnection();

    const body = await req.json();
    const { supplier, product, batch, stock, payment, userId } = body;

    // ----------------------------
    // Basic validation
    // ----------------------------
    if (!userId) {
      return NextResponse.json(
        { error: "User not authenticated" },
        { status: 401 },
      );
    }

    // ----------------------------
    // Normalize inputs
    // ----------------------------
    const productName = product.name?.trim().toLowerCase();
    const tradeName = product.brand_name?.trim().toLowerCase();
    const type = product.type?.trim().toLowerCase();
    const dosageForm = product.dosage_form?.trim().toLowerCase();
    const specification = product.specification?.trim().toLowerCase() || "";

    // ----------------------------
    // Duplicate check
    // ----------------------------
    const [existing]: any = await connection.query(
      `
      SELECT pv.variant_id
      FROM product_variant pv
      JOIN product p ON pv.product_id = p.product_id
      JOIN trade_name t ON pv.trade_id = t.trade_id
      WHERE LOWER(p.name) = ?
        AND LOWER(t.trade_name) = ?
        AND LOWER(IFNULL(pv.type, '')) = ?
        AND LOWER(IFNULL(pv.dosage_form, '')) = ?
        AND LOWER(IFNULL(pv.pack_size, '')) = ?
      LIMIT 1
      `,
      [productName, tradeName, type || "", dosageForm || "", specification],
    );

    if (existing.length > 0) {
      return NextResponse.json(
        {
          error:
            "❌ Duplicate product: same product, trade name, type, dosage form, and specification already exists",
        },
        { status: 400 },
      );
    }

    // ----------------------------
    // Safe transformations
    // ----------------------------
    const safePrescription =
      product.prescription === "Yes" || product.prescription === "አዎ" ? 1 : 0;

    const expiryDateValue = stock.expiryDate
      ? new Date(stock.expiryDate).toISOString().slice(0, 10)
      : null;

    const dbPaymentTypeMap: Record<string, string> = {
      Cash: "cash",
      Credit: "credit",
      "Half-Credit": "credit",
      "Bank Transfer": "bank",
    };

    const dbPaymentType = dbPaymentTypeMap[payment.payment_type] || "cash";

    let paidAmount = Number(payment.paid_amount) || 0;
    if (dbPaymentType === "credit" && payment.payment_type !== "Half-Credit") {
      paidAmount = 0;
    }

    const checkDate =
      dbPaymentType === "credit" && payment.check_pay_date
        ? payment.check_pay_date
        : null;

    const isDrug = product.item_type === "drug";

    // ----------------------------
    // CALL PROCEDURE
    // ----------------------------
    await connection.query(
      `CALL StockInTransaction(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        userId,

        supplier.supplier_name?.trim(),
        supplier.contact_person?.trim() || null,
        supplier.phone?.trim() || null,
        supplier.email?.trim() || null,
        supplier.address?.trim() || null,

        product.name?.trim(),
        product.brand_name?.trim() || null,
        product.category?.trim() || null,

        isDrug ? product.type?.trim() : null,
        isDrug ? product.dosage_form?.trim() : null,
        product.specification?.trim() || null,
        isDrug ? safePrescription : null,

        product.item_type || "non_drug",
        !isDrug ? product.non_drug_type?.trim() : null,

        batch.batch_number?.trim(),
        expiryDateValue,

        Number(stock.quantity),
        Number(stock.price_per_pack),
        stock.packaging?.trim() || null,
        stock.stocked_date || new Date(),

        dbPaymentType,
        Number(payment.total_payment),
        paidAmount,
        checkDate,
        payment.notes?.trim() || null,
      ],
    );

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("STOCK PROCEDURE ERROR:", error);

    // MySQL custom SIGNAL error
    if (error?.errno === 1644) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        error: "Transaction failed",
        details: error.message,
      },
      { status: 500 },
    );

  } finally {
    // 🔥 SAFE RELEASE (prevents MySQL sleep buildup)
    if (connection) {
      try {
        connection.release();
      } catch (e) {
        console.error("Connection release error:", e);
      }
    }
  }
}
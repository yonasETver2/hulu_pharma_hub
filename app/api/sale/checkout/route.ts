import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let connection: any;

  try {
    connection = await getConnection();

    const body = await req.json();

    const { items, method, cashierId, cashierName } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({
        success: false,
        message: "Cart is empty",
      });
    }

    await connection.beginTransaction();

    // CREATE SALE
    const [saleResult]: any = await connection.execute(
      `
      INSERT INTO sale (cashier)
      VALUES (?)
      `,
      [cashierName]
    );

    const saleId = saleResult.insertId;

    let totalAmount = 0;

    // PROCESS ITEMS
    for (const item of items) {
      totalAmount += Number(item.total);

      // LOCK THE EXACT BATCH
      const [rows]: any = await connection.execute(
        `
        SELECT
          di.dispatch_item_id,
          di.quantity,
          di.batch_id,
          b.batch_number
        FROM dispatch_item di
        JOIN batch b
          ON b.batch_id = di.batch_id
        JOIN dispatch_report dr
          ON dr.report_id = di.report_id
        WHERE di.batch_id = ?
          AND dr.status = 'verified'
        FOR UPDATE
        `,
        [item.batch_id]
      );

      if (!rows.length) {
        throw new Error(
          `Batch ${item.batch_number} not found in dispensary`
        );
      }

      const dispatchItem = rows[0];

      // CHECK STOCK
      if (Number(dispatchItem.quantity) < Number(item.qty)) {
        throw new Error(
          `Not enough stock for batch ${item.batch_number}`
        );
      }

      // SAVE DISPENSARY ITEM
      await connection.execute(
        `
        INSERT INTO dispensary_item
        (
          sale_id,
          batch_id,
          quantity,
          unit_price
        )
        VALUES (?, ?, ?, ?)
        `,
        [
          saleId,
          item.batch_id,
          item.qty,
          item.price,
        ]
      );

      // REDUCE DISPENSARY STOCK
      await connection.execute(
        `
        UPDATE dispatch_item
        SET quantity = quantity - ?
        WHERE dispatch_item_id = ?
        `,
        [
          item.qty,
          dispatchItem.dispatch_item_id,
        ]
      );
    }

    // SAVE PAYMENT
    await connection.execute(
      `
      INSERT INTO dispensarypayment
      (
        sale_id,
        payment_type,
        total_amount,
        paid_amount
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        saleId,
        method.toUpperCase(),
        totalAmount,
        totalAmount,
      ]
    );

    // CASH PAYMENT LOGIC
    if (method.toUpperCase() === "CASH") {
      // DAILY CASH REPORT
      await connection.execute(
        `
        INSERT INTO daily_cash_report
        (
          report_date,
          cashier_id,
          total_sales,
          total_cash
        )
        VALUES (CURDATE(), ?, ?, ?)

        ON DUPLICATE KEY UPDATE
          total_sales = total_sales + VALUES(total_sales),
          total_cash = total_cash + VALUES(total_cash)
        `,
        [
          cashierId,
          totalAmount,
          totalAmount,
        ]
      );

      // CASH SUBMISSION
      const [cashSub]: any = await connection.execute(
        `
        INSERT INTO cash_submission
        (
          cashier_id,
          total_amount
        )
        VALUES (?, ?)
        `,
        [
          cashierId,
          totalAmount,
        ]
      );

      const cashSubmissionId = cashSub.insertId;

      // CASH SUBMISSION DETAIL
      await connection.execute(
        `
        INSERT INTO cash_submission_detail
        (
          cash_submission_id,
          payment_type,
          amount
        )
        VALUES (?, ?, ?)
        `,
        [
          cashSubmissionId,
          "cash",
          totalAmount,
        ]
      );
    }

    await connection.commit();

    return NextResponse.json({
      success: true,
      saleId,
      message: "Sale completed successfully",
    });

  } catch (err: any) {

    if (connection) {
      try {
        await connection.rollback();
      } catch {}
    }

    console.error(err);

    return NextResponse.json(
      {
        success: false,
        message: err.message || "Checkout failed",
      },
      { status: 500 }
    );

  } finally {

    if (connection) {
      connection.release();
    }
  }
}
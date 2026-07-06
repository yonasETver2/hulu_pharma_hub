import { getConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/authOptions";
import { getServerSession } from "next-auth";

export async function POST(req: Request) {
  const connection = await getConnection();

  try {
    const session = await getServerSession(authOptions);
    const userID = session?.user?.id;

    if (!userID) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { report_id } = body;

    if (!report_id) {
      return NextResponse.json(
        { success: false, error: "report_id required" },
        { status: 400 }
      );
    }

    // 🔥 CALL PROCEDURE (unchanged logic)
    await connection.query(
      "CALL ApproveDispatchReceipt(?, ?)",
      [report_id, userID]
    );

    return NextResponse.json({
      success: true,
      message: "Dispatch approved and stock updated",
    });

  } catch (err: any) {
    console.error("Approve dispatch error:", err);

    return NextResponse.json(
      { success: false, error: "Failed to approve dispatch" },
      { status: 500 }
    );

  } finally {
    // 🔥 ALWAYS release connection safely
    connection.release();
  }
}
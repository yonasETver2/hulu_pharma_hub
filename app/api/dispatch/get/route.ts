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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { report_id } = body;

    if (!report_id) {
      return NextResponse.json(
        { success: false, error: "report_id required" },
        { status: 400 },
      );
    }

    const [rows]: any = await connection.query(
      "CALL GetDispatchReportDetails(?)",
      [report_id],
    );

    return NextResponse.json({
      success: true,
      data: rows?.[0] ?? [],
    });
  } catch (err: any) {
    console.error("Get dispatch error:", err);

    return NextResponse.json(
      { success: false, error: "Failed to load dispatch" },
      { status: 500 },
    );
  } finally {
    // 🔥 always release connection
    connection.release();
  }
}

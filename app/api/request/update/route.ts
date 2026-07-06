import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function PATCH(req: Request) {
  try {
    const { request_id, status } = await req.json();

    if (!request_id || !status) {
      return NextResponse.json(
        { error: "Missing data" },
        { status: 400 }
      );
    }

    await query(
      `UPDATE request SET status = ? WHERE request_id = ?`,
      [status, request_id]
    );

    return NextResponse.json({ success: true });

  } catch (err: any) {
    console.error("REQUEST UPDATE ERROR:", err);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
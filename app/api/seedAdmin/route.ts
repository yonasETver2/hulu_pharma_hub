import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    const result: any = await query(
      "SELECT sign_up_id FROM sign_up WHERE user_type='admin' LIMIT 1"
    );

    const rows = Array.isArray(result?.[0]) ? result[0] : result;

    if (rows?.length > 0) {
      return NextResponse.json({
        success: true,
        message: "Admin already exists",
      });
    }

    const hashedPassword = await bcrypt.hash("123456", 10);

    await query(
      "INSERT INTO sign_up (user_name, email_adress, usr_password, user_type) VALUES (?, ?, ?, ?)",
      ["admin", "admin@example.com", hashedPassword, "admin"]
    );

    return NextResponse.json({
      success: true,
      message: "Default admin created",
    });

  } catch (err: any) {
    console.error("seedAdmin error:", err);

    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Server error",
      },
      { status: 500 }
    );
  }
}
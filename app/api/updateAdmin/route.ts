import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const password = body?.password;

    // -----------------------
    // VALIDATION
    // -----------------------
    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { success: false, message: "Password is required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Password too short" },
        { status: 400 }
      );
    }

    // -----------------------
    // HASH PASSWORD
    // -----------------------
    const hashedPassword = await bcrypt.hash(password, 10);

    // -----------------------
    // UPDATE ADMIN PASSWORD
    // -----------------------
    await query(
      `UPDATE sign_up 
       SET usr_password = ? 
       WHERE user_type = 'admin'`,
      [hashedPassword]
    );

    return NextResponse.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (err: any) {
    console.error("updateAdmin error:", err);

    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Server error",
      },
      { status: 500 }
    );
  }
}
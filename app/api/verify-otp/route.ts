import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const userId = Number(body?.userId);
    const otp = String(body?.otp || "").trim();
    const deviceId = body?.deviceId?.trim() || null;

    // -----------------------
    // VALIDATION
    // -----------------------
    if (!userId || !otp) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing required data",
        },
        { status: 400 }
      );
    }

    // -----------------------
    // GET USER EMAIL
    // -----------------------
    const userResult: any = await query(
      `
      SELECT email_adress
      FROM sign_up
      WHERE sign_up_id = ?
      LIMIT 1
      `,
      [userId]
    );

    const users = Array.isArray(userResult?.[0])
      ? userResult[0]
      : userResult;

    if (!users?.length) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 }
      );
    }

    const email = users[0].email_adress;

    // -----------------------
    // VERIFY OTP
    // -----------------------
    const otpResult: any = await query(
      `
      SELECT id
      FROM otp_store
      WHERE email = ?
        AND otp = ?
        AND expires_at > NOW()
      LIMIT 1
      `,
      [email, otp]
    );

    const otpRows = Array.isArray(otpResult?.[0])
      ? otpResult[0]
      : otpResult;

    if (!otpRows?.length) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired OTP",
        },
        { status: 401 }
      );
    }

    // -----------------------
    // SAVE DEVICE
    // -----------------------
    if (deviceId) {
      await query(
        `
        INSERT IGNORE INTO user_devices
        (user_id, device_id)
        VALUES (?, ?)
        `,
        [userId, deviceId]
      );
    }

    // -----------------------
    // DELETE USED OTP
    // -----------------------
    await query(
      `
      DELETE FROM otp_store
      WHERE email = ?
      `,
      [email]
    );

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully",
    });

  } catch (err: any) {
    console.error("OTP VERIFY ERROR:", err);

    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Server error",
      },
      { status: 500 }
    );
  }
}
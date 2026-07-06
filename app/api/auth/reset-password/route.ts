import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  const { identifier, otp, newPassword } = await req.json();

  // 1️⃣ Find OTP
  const otpResult: any = await query(
    `
    SELECT *
    FROM otp_store
    WHERE email = ?
      AND otp = ?
      AND expires_at > NOW()
    `,
    [identifier, otp]
  );

  const otpRow = otpResult[0]?.[0]; // ✅ FIX HERE

  if (!otpRow) {
    return NextResponse.json({
      success: false,
      message: "Invalid or expired OTP.",
    });
  }

  // 2️⃣ Find user
  const userResult: any = await query(
    `
    SELECT *
    FROM sign_up
    WHERE email_adress = ?
       OR user_name = ?
    `,
    [identifier, identifier]
  );

  const user = userResult[0]?.[0]; // ✅ FIX HERE

  if (!user) {
    return NextResponse.json({
      success: false,
      message: "User not found.",
    });
  }

  // 3️⃣ Hash password
  const hashed = await bcrypt.hash(newPassword, 10);

  // 4️⃣ Update password
  await query(
    `
    UPDATE sign_up
    SET usr_password = ?
    WHERE sign_up_id = ?
    `,
    [hashed, user.sign_up_id]
  );

  // 5️⃣ Delete OTP
  await query(
    `
    DELETE FROM otp_store
    WHERE id = ?
    `,
    [otpRow.id]
  );

  return NextResponse.json({ success: true });
}
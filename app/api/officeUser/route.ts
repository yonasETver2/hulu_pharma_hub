import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";

/* =========================
   GET → Fetch office users
========================= */
export async function GET() {
  try {
    const result: any = await query(`CALL get_office_users()`);

    let data: any[] = [];

    // 🔥 safe stored procedure handling
    if (Array.isArray(result?.[0])) {
      data = result[0];
    } else if (Array.isArray(result)) {
      data = result;
    }

    const users = data.map((u: any) => ({
      sign_up_id: u.sign_up_id,
      email_adress: u.email_adress,
      user_name: u.user_name,
      user_type: u.user_type,
    }));

    return NextResponse.json({ success: true, users });

  } catch (error: any) {
    console.error("Error fetching office users:", error);

    return NextResponse.json(
      {
        success: false,
        users: [],
        message: error.message,
      },
      { status: 500 }
    );
  }
}

/* =========================
   POST → Create office user
========================= */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email_adress, user_name, usr_password, confirm_password } = body;

    if (!email_adress || !user_name || !usr_password || !confirm_password) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    if (usr_password !== confirm_password) {
      return NextResponse.json(
        { message: "Passwords do not match" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(usr_password, 10);

    await query(
      `INSERT INTO sign_up (email_adress, user_name, user_type, usr_password)
       VALUES (?, ?, 'admin', ?)`,
      [email_adress, user_name, hashedPassword]
    );

    return NextResponse.json({
      success: true,
      message: "Office user created successfully",
    });

  } catch (error: any) {
    console.error("Error creating office user:", error);

    if (error.code === "ER_DUP_ENTRY") {
      if (error.sqlMessage?.includes("unique_email")) {
        return NextResponse.json(
          { message: "Email already exists" },
          { status: 400 }
        );
      }

      if (error.sqlMessage?.includes("unique_username")) {
        return NextResponse.json(
          { message: "Username already exists" },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { message: "Email or username already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
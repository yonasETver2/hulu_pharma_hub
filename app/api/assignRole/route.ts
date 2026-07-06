import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { sign_up_id, role_name, description, menu_ids } =
      await req.json();

    if (!sign_up_id || !menu_ids || !Array.isArray(menu_ids)) {
      return NextResponse.json(
        { message: "User, role name, and menu IDs are required" },
        { status: 400 }
      );
    }

    // Convert array → JSON string for MySQL JSON parameter
    const menuIdsJSON = JSON.stringify(menu_ids);

    await query(
      `CALL AssignUserRole(?, ?, ?, ?)`,
      [
        Number(sign_up_id),
        role_name || null,
        description || null,
        menuIdsJSON,
      ]
    );

    return NextResponse.json({ message: "Role assigned successfully" });
  } catch (error: any) {
    console.error("AssignUserRole API Error:", error);
    return NextResponse.json(
      { message: error.message || "Server error" },
      { status: 500 }
    );
  }
}
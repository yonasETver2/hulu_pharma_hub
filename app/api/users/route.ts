import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    // Fetch all users
   const users = (await query(
  "SELECT sign_up_id, user_name FROM sign_up"
)) as { sign_up_id: number; user_name: string }[];

    return NextResponse.json(users);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 },
    );
  }
}
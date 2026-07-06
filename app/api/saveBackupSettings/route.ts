import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { daily, dailyTime, weekly, monthly, folderPath } =
      await req.json();

    await query(
      `INSERT INTO Backup_Settings (id, daily, daily_time, weekly, monthly, folder_path)
       VALUES (1, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       daily = VALUES(daily),
       daily_time = VALUES(daily_time),
       weekly = VALUES(weekly),
       monthly = VALUES(monthly),
       folder_path = VALUES(folder_path)`,
      [daily, dailyTime, weekly, monthly, folderPath]
    );

    return NextResponse.json({
      success: true,
      message: "Saved successfully",
    });

  } catch (err: any) {
    console.error(err);

    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Save failed",
      },
      { status: 500 }
    );
  }
}
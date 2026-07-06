import { NextResponse } from "next/server";
import {query} from "@/lib/db";

export async function POST(req: Request) {
  const { reportId, userId } = await req.json();

  await query(
    `UPDATE Dispatch_Report 
     SET status='verified',
         verified_at = NOW(),
         verified_by = ?
     WHERE report_id = ?`,
    [userId, reportId]
  );

  return NextResponse.json({ success: true });
}
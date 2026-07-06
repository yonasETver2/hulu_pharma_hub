import { NextResponse } from "next/server";
import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { dbConfig } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { type, folderPath, fileName } = await req.json();

    if (!type || !folderPath || !fileName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const finalFolder = path.join(folderPath, type);
    const backupFile = path.join(finalFolder, fileName);

    if (!fs.existsSync(backupFile)) {
      return NextResponse.json(
        { error: "Backup file not found" },
        { status: 404 },
      );
    }

    const { host, user, password, database } = dbConfig;

    const mysqlPath = "mysql";

    const sqlBuffer = fs.readFileSync(backupFile);

    const result = spawnSync(
      mysqlPath,
      ["-h", host, "-u", user, `--password=${password}`, database],
      {
        input: sqlBuffer,
        maxBuffer: 1024 * 1024 * 50,
        encoding: "utf-8",
      },
    );

    if (result.error) {
      throw result.error;
    }

    if (result.status !== 0) {
      throw new Error(result.stderr || "Restore failed");
    }

    return NextResponse.json({
      message: "Database restored successfully",
    });
  } catch (err: any) {
    console.error("Restore error:", err);

    return NextResponse.json(
      {
        error: err.message || "Restore failed",
      },
      { status: 500 },
    );
  }
}

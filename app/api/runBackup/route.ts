import { NextResponse } from "next/server";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { dbConfig } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { type, folderPath } = await req.json();

    if (!folderPath) {
      return NextResponse.json(
        { error: "Folder path is required" },
        { status: 400 },
      );
    }

    const finalFolder = path.join(folderPath, type || "manual");

    fs.mkdirSync(finalFolder, { recursive: true });

    const finalFile = path.join(finalFolder, `${type}_backup.sql`);

    const tempFile = path.join(finalFolder, `${type}_backup_temp.sql`);

    const { host, user, password, database } = dbConfig;

    const mysqldumpPath =
      "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqldump.exe";

    await new Promise((resolve, reject) => {
      const child = spawn(mysqldumpPath, [
        "-h",
        host,
        "-u",
        user,
        `--password=${password}`,
        "--routines",
        "--triggers",
        "--events",
        "--single-transaction",
        "--quick",
        "--lock-tables=false",
        "--set-gtid-purged=OFF",
        database,
      ]);

      const writeStream = fs.createWriteStream(tempFile);

      child.stdout.pipe(writeStream);

      child.on("error", (err) => {
        writeStream.close();
        reject(err);
      });

      child.on("close", (code) => {
        writeStream.close();

        if (code !== 0) {
          if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
          return reject(new Error("Backup failed"));
        }

        if (fs.existsSync(finalFile)) {
          fs.unlinkSync(finalFile);
        }

        fs.renameSync(tempFile, finalFile);

        resolve(true);
      });
    });

    return NextResponse.json({
      message: "Backup replaced safely",
      path: finalFile,
    });
  } catch (err: any) {
    console.error("Backup error:", err);

    return NextResponse.json(
      {
        error: err.message || "Backup failed",
      },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import fsSync from "fs";

export async function POST(req: Request) {
  try {
    const { folderPath } = await req.json();

    if (!folderPath) {
      return NextResponse.json(
        { error: "Folder path required" },
        { status: 400 },
      );
    }

    const base = path.resolve(folderPath);

    const dirEntries = await fs.readdir(base, {
      withFileTypes: true,
    });

    const folders = dirEntries
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    const result: Record<string, any[]> = {};

    for (const folder of folders) {
      const dir = path.join(base, folder);

      let files: string[] = [];

      try {
        files = (await fs.readdir(dir)).filter((f) =>
          f.endsWith(".sql"),
        );
      } catch {
        files = [];
      }

      // 🔥 ADD METADATA HERE
      result[folder] = files.map((file) => {
        const fullPath = path.join(dir, file);
        const stats = fsSync.statSync(fullPath);

        return {
          name: file,
          created: stats.birthtime, // or mtime fallback
        };
      });
    }

    return NextResponse.json(result);
  } catch (err: any) {
    console.error(err);

    return NextResponse.json(
      { error: "Failed to list backups" },
      { status: 500 },
    );
  }
}
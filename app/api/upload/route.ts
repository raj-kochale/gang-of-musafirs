import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

// Leave headroom under the Vercel Function request body limit.
const MAX_TOTAL_SIZE = 4 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
};

export async function POST(req: NextRequest) {
    try {
        if (!process.env.BLOB_READ_WRITE_TOKEN && process.env.NODE_ENV !== "development") {
            return NextResponse.json({ error: "Image storage is not configured." }, { status: 503 });
        }

        const formData = await req.formData();
        const files = formData.getAll("files");

        if (!files.length) {
            return NextResponse.json({ error: "No files provided" }, { status: 400 });
        }
        if (files.some((file) => !(file instanceof File))) {
            return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
        }
        const imageFiles = files as File[];
        if (imageFiles.length > 10 || imageFiles.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_SIZE) {
            return NextResponse.json({ error: "Upload up to 10 images with a combined size under 4MB." }, { status: 413 });
        }

        const uploaded: string[] = [];

        for (const file of imageFiles) {
            const extension = EXTENSIONS[file.type];
            if (!extension) {
                return NextResponse.json(
                    { error: `Invalid file type: ${file.type}. Allowed: JPEG, PNG, WebP, GIF` },
                    { status: 400 }
                );
            }
            const baseName = file.name
                .replace(/\.[^.]+$/, "")
                .replace(/[^a-zA-Z0-9_-]/g, "_")
                .substring(0, 50);
            const fileName = `${baseName || "image"}_${randomUUID()}${extension}`;
            if (process.env.BLOB_READ_WRITE_TOKEN) {
                const blob = await put(`uploads/${fileName}`, file, {
                    access: "public",
                    contentType: file.type,
                    token: process.env.BLOB_READ_WRITE_TOKEN,
                });
                uploaded.push(blob.url);
            } else {
                const uploadDir = path.join(process.cwd(), "public", "uploads");
                await mkdir(uploadDir, { recursive: true });
                await writeFile(path.join(uploadDir, fileName), Buffer.from(await file.arrayBuffer()));
                uploaded.push(`/uploads/${fileName}`);
            }
        }

        return NextResponse.json({ urls: uploaded }, { status: 200 });
    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json({ error: "Upload failed" }, { status: 500 });
    }
}

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import PackageModel from "@/lib/models/Package";
import { getPublicPackages, invalidatePublicPackages } from "@/lib/publicContent";

// GET all packages
export async function GET() {
    return NextResponse.json(await getPublicPackages());
}

// POST – create new package
export async function POST(req: NextRequest) {
    try {
        const db = await connectDB();
        if (!db) {
            return NextResponse.json(
                { error: "Database not connected. Set MONGODB_URI in .env.local" },
                { status: 503 }
            );
        }

        const body = await req.json();

        // Auto-generate slug from name if not provided
        if (!body.slug && body.name) {
            body.slug = body.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "");
        }

        const pkg = await PackageModel.create(body);
        await invalidatePublicPackages();
        return NextResponse.json(
            { package: { ...pkg.toObject(), _id: String(pkg._id), id: String(pkg._id) } },
            { status: 201 }
        );
    } catch (err: unknown) {
        console.error("POST /api/packages error:", err);
        const message = err instanceof Error ? err.message : "Server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

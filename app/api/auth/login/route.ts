import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rateLimit";
import { createAdminToken } from "@/lib/adminToken";

const limiter = rateLimit({ interval: 15 * 60_000, max: 5, prefix: "admin-login" });

export async function POST(req: NextRequest) {
    try {
        if (!(await limiter.check(req)).success) {
            return NextResponse.json({ error: "Too many attempts. Please wait and try again." }, { status: 429 });
        }
        const body = await req.json();
        const password = typeof body?.password === "string" ? body.password : "";
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminPassword) {
            return NextResponse.json(
                { error: "Admin password not configured. Set ADMIN_PASSWORD in .env.local" },
                { status: 500 }
            );
        }

        if (password !== adminPassword) {
            return NextResponse.json({ error: "Invalid password" }, { status: 401 });
        }

        const token = await createAdminToken();
        if (!token) {
            return NextResponse.json({ error: "Admin session signing is not configured." }, { status: 500 });
        }

        const response = NextResponse.json({ success: true });
        response.cookies.set("admin_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        return response;
    } catch {
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}

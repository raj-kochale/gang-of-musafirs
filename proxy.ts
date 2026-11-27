import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { verifyAdminToken } from "@/lib/adminToken";

/**
 * Validate the legacy admin_token cookie (SHA-256 of password + salt).
 * Returns true if the cookie is present and matches the expected hash.
 */
async function hasValidAdminToken(request: NextRequest): Promise<boolean> {
    const token = request.cookies.get("admin_token")?.value;
    return verifyAdminToken(token);
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Skip auth for login page and auth API routes
    if (pathname === "/admin/login" || pathname.startsWith("/api/auth")) {
        return NextResponse.next();
    }

    // ── Admin page routes ──
    if (pathname.startsWith("/admin")) {
        const session = await auth();

        // Not signed in → check legacy token, else redirect to login
        if (!session?.user) {
            if (await hasValidAdminToken(request)) {
                return NextResponse.next();
            }
            const loginUrl = new URL("/admin/login", request.url);
            loginUrl.searchParams.set("callbackUrl", pathname);
            return NextResponse.redirect(loginUrl);
        }

        // Signed in but not admin → redirect to home
        if (session.user.role !== "admin") {
            return NextResponse.redirect(new URL("/", request.url));
        }

        return NextResponse.next();
    }

    // ── Protected administration APIs ──
    const adminApi = pathname.startsWith("/api/packages") ||
        pathname.startsWith("/api/blog") ||
        pathname.startsWith("/api/inquiries") ||
        pathname === "/api/upload" ||
        (pathname.startsWith("/api/bookings") && pathname !== "/api/bookings/create-order" && pathname !== "/api/bookings/verify");

    if (adminApi) {
        const session = await auth();
        const isAdmin = session?.user?.role === "admin";

        // The customer booking list may only return the signed-in user's own records.
        const ownBookingsRequest = pathname === "/api/bookings" && request.method === "GET" &&
            !!session?.user?.email &&
            request.nextUrl.searchParams.get("email")?.toLowerCase() === session.user.email.toLowerCase();

        if (!isAdmin && !ownBookingsRequest) {
            if (!(await hasValidAdminToken(request))) {
                return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
            }
        }
        return NextResponse.next();
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/admin/:path*",
        "/api/packages/:path*",
        "/api/blog/:path*",
        "/api/inquiries/:path*",
        "/api/bookings",
        "/api/bookings/:path*",
        "/api/upload",
    ],
};

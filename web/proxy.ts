import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Next 16 renamed middleware.ts → proxy.ts.
export async function proxy(request: NextRequest) {
  // Supabase falls back to the Site URL root (/?code=…) when a redirect URL
  // isn't allow-listed. Finish the sign-in instead of dropping the code.
  const { pathname, searchParams } = request.nextUrl;
  if (pathname === "/" && searchParams.get("code")) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/callback";
    return NextResponse.redirect(url);
  }
  return updateSession(request);
}

export const config = {
  // Skip static files and images: no session needed there.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};

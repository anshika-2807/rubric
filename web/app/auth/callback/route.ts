import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The email link / Google sends the user here with ?code=...
// We swap that one-time code for a session cookie, then go to the profile.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/profile/me`);
  }
  return NextResponse.redirect(`${origin}/login?error=auth`);
}

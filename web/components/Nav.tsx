import Link from "next/link";
import { Suspense } from "react";
import { LogoMark, Wordmark } from "./Logo";
import { getUser } from "@/lib/supabase/server";

// The nav itself is static (prerendered once). Only the auth button
// reads cookies, so only it waits — inside <Suspense>.
export function Nav() {
  return (
    <nav className="rb-nav" aria-label="Main">
      <Link href="/" className="rb-brand" aria-label="rubrik. home">
        <LogoMark size={36} />
        <Wordmark />
      </Link>
      <div className="rb-nav-links">
        <Link href="/skills">Skills</Link>
        <Link href="/#how" className="hide-sm">How it works</Link>
        <Suspense fallback={<Link href="/login" className="rb-btn rb-btn-sm">Sign in</Link>}>
          <AuthButton />
        </Suspense>
      </div>
    </nav>
  );
}

async function AuthButton() {
  const user = await getUser();
  return user ? (
    <>
      <Link href="/settings" className="hide-sm">Settings</Link>
      <Link href="/profile/me" className="rb-btn rb-btn-sm">My profile</Link>
    </>
  ) : (
    <Link href="/login" className="rb-btn rb-btn-sm">Sign in</Link>
  );
}

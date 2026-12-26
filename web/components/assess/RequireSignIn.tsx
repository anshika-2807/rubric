import Link from "next/link";
import { Suspense } from "react";
import { getUser } from "@/lib/supabase/server";

// Assessments need an account, so the result lands on a profile.
export function RequireSignIn({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="rb-shell rb-section"><span className="rb-label">Checking sign-in…</span></div>}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (user) return <>{children}</>;
  return (
    <div className="rb-shell rb-section" style={{ maxWidth: 560 }}>
      <span className="rb-label rb-label-accent">One step first</span>
      <h1 className="rb-display" style={{ fontSize: 44, marginTop: 12 }}>Sign in to <span className="rb-turn">get verified.</span></h1>
      <p className="rb-lede" style={{ marginTop: 16, fontSize: 16 }}>Your result is saved to your profile, so you prove it once and share it anywhere.</p>
      <Link href="/login" className="rb-btn rb-btn-accent" style={{ marginTop: 28 }}>Sign in</Link>
    </div>
  );
}

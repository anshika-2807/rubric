import type { Metadata } from "next";
import { supabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="rb-shell rb-section" style={{ maxWidth: 520 }}>
      <span className="rb-label rb-label-accent">Sign in</span>
      <h1 className="rb-display" style={{ fontSize: 48, marginTop: 12 }}>
        Your proof, <span className="rb-turn">in one place.</span>
      </h1>
      <p className="rb-lede" style={{ marginTop: 16, fontSize: 16 }}>
        No password. We email you a one-time link.
      </p>
      <div style={{ marginTop: 32 }}>
        {supabaseConfigured ? (
          <LoginForm />
        ) : (
          <div className="rb-notice rb-notice-warn">
            <span className="rb-notice-mark">!</span>
            <span>Auth not configured yet. Add Supabase keys to <code>.env.local</code> (see <code>.env.example</code>).</span>
          </div>
        )}
      </div>
    </div>
  );
}

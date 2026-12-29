"use client";
// "use client" = this component runs in the browser.
// Needed here because it uses state (useState) and handles clicks.
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "sending" | "sent" | "error";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const redirectTo = () => `${window.location.origin}/auth/callback`;

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo() },
    });
    if (error) {
      setError(/rate limit/i.test(error.message)
        ? "Too many sign-in emails were sent in the last hour. Use Continue with Google, or try again in a while."
        : error.message);
      setStatus("error");
    }
    else setStatus("sent");
  }

  async function google() {
    await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo() } });
  }

  if (status === "sent") {
    return (
      <div className="rb-panel rb-panel-hard">
        <span className="rb-label rb-label-accent">Check your inbox</span>
        <p style={{ marginTop: 8 }}>We sent a sign-in link to <b>{email}</b>.</p>
      </div>
    );
  }

  return (
    <form onSubmit={sendLink} className="rb-stack">
      <label>
        <span className="rb-label rb-field-label">Email</span>
        <input className="rb-field" type="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" autoComplete="email" />
      </label>
      <button className="rb-btn rb-btn-accent" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Email me a link"}
      </button>
      <button type="button" className="rb-btn rb-btn-ghost" onClick={google}>Continue with Google</button>
      {status === "error" && <p role="alert" style={{ color: "var(--danger)", fontSize: 14 }}>{error}</p>}
    </form>
  );
}

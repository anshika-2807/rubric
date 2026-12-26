"use client";
// useActionState (React 19): runs a Server Action and gives back its result,
// so the form can show "Saved." or an error without any fetch code.
import { useActionState } from "react";
import { updateProfile, type FormState } from "./actions";

type P = { handle: string; display_name: string | null; headline: string | null; bio: string | null };

export function ProfileForm({ profile }: { profile: P }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} className="rb-stack">
      <label><span className="rb-label rb-field-label">Name</span>
        <input className="rb-field" name="display_name" defaultValue={profile.display_name ?? ""} maxLength={60} /></label>
      <label><span className="rb-label rb-field-label">Handle · rubrik/profile/…</span>
        <input className="rb-field" name="handle" defaultValue={profile.handle} required pattern="[a-z0-9\-]{3,30}" maxLength={30} /></label>
      <label><span className="rb-label rb-field-label">Headline</span>
        <input className="rb-field" name="headline" defaultValue={profile.headline ?? ""} maxLength={80}
          placeholder="e.g. 2nd-year BBA · into strategy & design" /></label>
      <label><span className="rb-label rb-field-label">Bio</span>
        <textarea className="rb-field" name="bio" rows={3} defaultValue={profile.bio ?? ""} maxLength={400}
          placeholder="One or two lines. Proof does the talking." /></label>
      <div className="rb-row">
        <button className="rb-btn rb-btn-accent" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
        {state.ok && <span role="status" style={{ color: "var(--success)", fontSize: 14 }}>{state.ok}</span>}
        {state.error && <span role="alert" style={{ color: "var(--danger)", fontSize: 14 }}>{state.error}</span>}
      </div>
    </form>
  );
}

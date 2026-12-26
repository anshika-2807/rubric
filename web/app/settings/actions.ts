"use server";
// Server Actions: functions that run on the server, called straight from a <form>.
// They use the USER's Supabase client (not the secret key), so Row Level
// Security and column grants decide what each person may change.
import { revalidatePath } from "next/cache";
import { createClient, getUser } from "@/lib/supabase/server";

export type FormState = { ok?: string; error?: string };

const HANDLE = /^[a-z0-9-]{3,30}$/;
const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Sign in again." };

  const handle = clean(form.get("handle"), 30).toLowerCase();
  if (!HANDLE.test(handle)) return { error: "Handle: 3–30 characters, lowercase letters, numbers and dashes only." };

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({
    handle,
    display_name: clean(form.get("display_name"), 60) || null,
    headline: clean(form.get("headline"), 80) || null,
    bio: String(form.get("bio") ?? "").trim().slice(0, 400) || null,
  }).eq("id", user.id);

  if (error?.code === "23505") return { error: `“${handle}” is taken. Try another handle.` };
  if (error) return { error: "Could not save. Try again." };
  revalidatePath("/settings");
  return { ok: "Saved." };
}

export async function createShareLink(form: FormData) {
  const user = await getUser();
  if (!user) return;
  const days = Number(form.get("expires"));
  const supabase = await createClient();
  await supabase.from("share_links").insert({
    user_id: user.id,
    label: clean(form.get("label"), 60) || "Share link",
    include_evidence: form.get("include_evidence") === "on",
    expires_at: days > 0 ? new Date(Date.now() + days * 86_400_000).toISOString() : null,
  });
  revalidatePath("/settings");
}

export async function setRevoked(form: FormData) {
  const supabase = await createClient();
  // RLS: this only matches a row if it is yours. Someone else's id updates nothing.
  await supabase.from("share_links").update({ revoked: form.get("revoked") === "true" }).eq("id", String(form.get("id")));
  revalidatePath("/settings");
}

export async function deleteShareLink(form: FormData) {
  const supabase = await createClient();
  await supabase.from("share_links").delete().eq("id", String(form.get("id")));
  revalidatePath("/settings");
}

import "server-only";
import { headers } from "next/headers";
import { getAdmin } from "@/lib/supabase/admin";

// Link-preview crawlers (WhatsApp, LinkedIn, Slack…) fetch the page when a link
// is pasted. They are not a recruiter opening it, so they never count as a view.
const BOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|slack|linkedin|discord|telegram|embedly|skype|curl|wget/i;

export type ShareContext = {
  link: { id: string; include_evidence: boolean };
  profile: { id: string; handle: string; display_name: string | null; headline: string | null; bio: string | null };
};

const TOKEN = /^[A-Za-z0-9_-]{16,40}$/;

/**
 * Resolve a share token. The token is the only permission a recruiter has,
 * so every check happens here: format, revoked, expired. Returns null for all
 * failures alike — a stranger can't tell "revoked" from "never existed".
 */
export async function resolveShare(token: string, countView: boolean): Promise<ShareContext | null> {
  if (!TOKEN.test(token)) return null;
  const db = getAdmin();
  if (!db) return null;
  const { data: link } = await db.from("share_links")
    .select("id, user_id, include_evidence, revoked, expires_at, view_count").eq("token", token).maybeSingle();
  if (!link || link.revoked) return null;
  if (link.expires_at && new Date(link.expires_at) < new Date()) return null;

  const { data: profile } = await db.from("profiles")
    .select("id, handle, display_name, headline, bio").eq("id", link.user_id).single();
  if (!profile) return null;

  if (countView && !BOT.test((await headers()).get("user-agent") ?? "")) {
    await db.from("share_links")
      .update({ view_count: link.view_count + 1, last_viewed_at: new Date().toISOString() }).eq("id", link.id);
  }
  return { link: { id: link.id, include_evidence: link.include_evidence }, profile };
}

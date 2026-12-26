// /result/[id] — the candidate sees everything; anyone else sees the verdict,
// credential and scores, but not the quotes or transcript.
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/engine/store";
import { createClient, getUser } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { ResultView } from "@/components/ResultView";

export default function ResultPage({ params }: PageProps<"/result/[id]">) {
  return (
    <Suspense fallback={<div className="rb-shell rb-section"><span className="rb-label">Loading result…</span></div>}>
      <Result params={params} />
    </Suspense>
  );
}

async function Result({ params }: { params: Promise<{ id: string }> }) {
  await connection(); // per-request data: never prerender (live DB, auth clock)
  const { id } = await params;
  const row = await getStore().attempts.get(id);
  if (!row || row.status !== "complete") notFound();

  const viewer = await getUser();
  const isOwner = viewer?.id === row.user_id;
  let owner: { handle: string; display_name: string | null } | null = null;
  if (supabaseConfigured) {
    const supabase = await createClient();
    ({ data: owner } = await supabase.from("profiles").select("handle, display_name").eq("id", row.user_id).maybeSingle());
  }
  return <ResultView row={row} owner={owner} isOwner={isOwner} showEvidence={isOwner} showTranscript={isOwner} />;
}

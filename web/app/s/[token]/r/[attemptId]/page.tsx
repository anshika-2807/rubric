// One credential, opened from a share link. Evidence + transcript only if the
// student ticked "show evidence" when creating the link.
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { resolveShare } from "@/lib/share";
import { getStore } from "@/lib/engine/store";
import { ResultView } from "@/components/ResultView";

export const metadata: Metadata = { title: "Verified result", robots: { index: false, follow: false } };

export default function SharedResultPage({ params }: PageProps<"/s/[token]/r/[attemptId]">) {
  return (
    <Suspense fallback={<div className="rb-shell rb-section"><span className="rb-label">Loading…</span></div>}>
      <SharedResult params={params} />
    </Suspense>
  );
}

async function SharedResult({ params }: { params: Promise<{ token: string; attemptId: string }> }) {
  await connection();
  const { token, attemptId } = await params;
  const ctx = await resolveShare(token, false);
  if (!ctx) notFound();
  const row = await getStore().attempts.get(attemptId);
  // The link only opens this student's own completed attempts — never someone else's.
  if (!row || row.user_id !== ctx.profile.id || row.status !== "complete") notFound();
  const ev = ctx.link.include_evidence;
  return <ResultView row={row} owner={ctx.profile} isOwner={false} showEvidence={ev} showTranscript={ev}
    backHref={`/s/${token}`} backLabel={`← ${ctx.profile.display_name || ctx.profile.handle}`} />;
}

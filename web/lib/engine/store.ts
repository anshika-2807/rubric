import "server-only";
// rubrik. persistence — same narrow interface as engine/store.js.
//
//   SUPABASE_SECRET_KEY set   → Supabase tables (production).
//   unset                     → JSON file at web/.data/store.json (local dev).
//
// The secret key bypasses Row Level Security, which is exactly why it lives
// only here, on the server. Browsers never get it, so they can read their own
// attempts but can never write a score.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { CONFIG } from "./config.js";
import { SUPABASE_URL } from "@/lib/supabase/env";

export type Attempt = {
  id: string; user_id: string; skill_id: string; competency_id: string; level: string;
  brief_id: string | null; status: string; pass: boolean | null; verified: boolean | null;
  grading: string | null; points: number | null; max_points: number | null;
  pass_threshold: number | null; assurance_tier: string | null;
  report: any; artifacts: any; evidence_hash: string | null;
  started_at: string; completed_at: string | null;
};
export type Verified = {
  id: string; user_id: string; attempt_id: string; skill_id: string; competency_id: string;
  level: string; provenance: number; context_tag: string | null; assurance_tier: string | null;
  verified_at: string;
};
type NewAttempt = { userId: string; skillId: string; competencyId: string; level: string; briefId?: string | null };
type NewVerified = {
  userId: string; attemptId: string; skillId: string; competencyId: string; level: string;
  provenance: number; contextTag?: string | null; assuranceTier?: string | null;
};

export interface Store {
  kind: "supabase" | "file";
  attempts: {
    create(a: NewAttempt): Promise<Attempt>;
    get(id: string): Promise<Attempt | null>;
    patch(id: string, patch: Partial<Attempt>): Promise<Attempt | null>;
    listByUser(userId: string): Promise<Attempt[]>;
  };
  verified: {
    add(v: NewVerified): Promise<Verified>;
    listByUser(userId: string): Promise<Verified[]>;
  };
}

const PATCHABLE = ["status", "pass", "verified", "grading", "points", "max_points", "pass_threshold",
  "assurance_tier", "report", "artifacts", "evidence_hash", "completed_at", "brief_id"] as const;
const pick = (patch: Partial<Attempt>) =>
  Object.fromEntries(Object.entries(patch).filter(([k]) => (PATCHABLE as readonly string[]).includes(k)));
const isUuid = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

// ── Supabase adapter ─────────────────────────────────────────────────────────
function supabaseStore(): Store {
  const db = createClient(SUPABASE_URL, CONFIG.supabaseSecretKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const must = <T>(r: { data: T | null; error: { message: string } | null }) => {
    if (r.error) throw new Error(`[store] ${r.error.message}`);
    return r.data as T;
  };
  return {
    kind: "supabase",
    attempts: {
      async create(a) {
        return must(await db.from("attempts").insert({
          user_id: a.userId, skill_id: a.skillId, competency_id: a.competencyId,
          level: a.level, brief_id: a.briefId ?? null,
        }).select().single());
      },
      async get(id) {
        if (!isUuid(id)) return null;
        return must(await db.from("attempts").select().eq("id", id).maybeSingle());
      },
      async patch(id, patch) {
        return must(await db.from("attempts").update(pick(patch)).eq("id", id).select().single());
      },
      async listByUser(userId) {
        return must(await db.from("attempts").select().eq("user_id", userId).order("started_at", { ascending: false }));
      },
    },
    verified: {
      async add(v) {
        return must(await db.from("verified_competencies").insert({
          user_id: v.userId, attempt_id: v.attemptId, skill_id: v.skillId, competency_id: v.competencyId,
          level: v.level, provenance: v.provenance, context_tag: v.contextTag ?? null,
          assurance_tier: v.assuranceTier ?? null,
        }).select().single());
      },
      async listByUser(userId) {
        return must(await db.from("verified_competencies").select().eq("user_id", userId).order("verified_at", { ascending: false }));
      },
    },
  };
}

// ── File adapter (local dev only) ────────────────────────────────────────────
function fileStore(): Store {
  const file = path.join(CONFIG.dataDir, "store.json");
  const load = (): { attempts: Attempt[]; verified: Verified[] } => {
    try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return { attempts: [], verified: [] }; }
  };
  const save = (db: ReturnType<typeof load>) => {
    fs.mkdirSync(CONFIG.dataDir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(db, null, 2));
  };
  const now = () => new Date().toISOString();
  return {
    kind: "file",
    attempts: {
      async create(a) {
        const db = load();
        const row: Attempt = {
          id: crypto.randomUUID(), user_id: a.userId, skill_id: a.skillId, competency_id: a.competencyId,
          level: a.level, brief_id: a.briefId ?? null, status: "in_progress", pass: null, verified: null,
          grading: null, points: null, max_points: null, pass_threshold: null, assurance_tier: null,
          report: null, artifacts: null, evidence_hash: null, started_at: now(), completed_at: null,
        };
        db.attempts.push(row); save(db); return row;
      },
      async get(id) { return load().attempts.find((x) => x.id === id) ?? null; },
      async patch(id, patch) {
        const db = load(); const row = db.attempts.find((x) => x.id === id);
        if (!row) return null;
        Object.assign(row, pick(patch)); save(db); return row;
      },
      async listByUser(userId) {
        return load().attempts.filter((x) => x.user_id === userId).sort((a, b) => b.started_at.localeCompare(a.started_at));
      },
    },
    verified: {
      async add(v) {
        const db = load();
        const row: Verified = {
          id: crypto.randomUUID(), user_id: v.userId, attempt_id: v.attemptId, skill_id: v.skillId,
          competency_id: v.competencyId, level: v.level, provenance: v.provenance,
          context_tag: v.contextTag ?? null, assurance_tier: v.assuranceTier ?? null, verified_at: now(),
        };
        db.verified.push(row); save(db); return row;
      },
      async listByUser(userId) {
        return load().verified.filter((x) => x.user_id === userId).sort((a, b) => b.verified_at.localeCompare(a.verified_at));
      },
    },
  };
}

let store: Store | null = null;
export function getStore(): Store {
  return (store ??= CONFIG.supabaseSecretKey ? supabaseStore() : fileStore());
}

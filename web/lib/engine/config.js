// rubrik. engine — configuration. SERVER ONLY.
//
// Single place where the environment is read. Nothing else in the engine
// touches process.env, so what is configurable is visible in one file.
//
// Everything here is server-side. No value in this file is ever serialised to
// the browser; see server.js for the (short) list of fields that are.

import 'server-only'; // hidden assessment material: build fails if a browser file imports this

import path from 'node:path';

// Next.js loads .env.local itself, so no .env parser here.

// Provider keys, in the order they are preferred. A provider is "available"
// only if its key is present, so deployment with one key works unchanged.
const PROVIDER_KEYS = {
  groq: process.env.GROQ_API_KEY || null,
  gemini: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || null,
  openai: process.env.OPENAI_API_KEY || null,
  anthropic: process.env.ANTHROPIC_API_KEY || null,
};

const fallbackOrder = (process.env.AI_FALLBACK_ORDER || 'groq,gemini,openai,anthropic')
  .split(',')
  .map(s => s.trim().toLowerCase())
  .filter(s => s in PROVIDER_KEYS);

const CONFIG = {
  port: parseInt(process.env.PORT || '4600', 10),

  // ── AI ─────────────────────────────────────────────────────────────────────
  providerKeys: PROVIDER_KEYS,
  fallbackOrder,
  // Providers we actually hold a key for, in preference order.
  get availableProviders() {
    return this.fallbackOrder.filter(p => this.providerKeys[p]);
  },
  // No key anywhere → mock mode. The full pipeline still runs; LLM-dependent
  // judgments become heuristic and are labelled as such in the UI.
  get mockMode() {
    return this.availableProviders.length === 0;
  },
  // Per-task model override. Unset → the chosen provider's own default for
  // that task (engine/ai/providers/*). Tasks are: classify | persona | evaluate.
  modelOverrides: {
    classify: process.env.MODEL_CLASSIFY || null,
    persona: process.env.MODEL_PERSONA || null,
    evaluate: process.env.MODEL_EVALUATE || null,
  },
  aiSessionCallBudget: parseInt(process.env.AI_SESSION_CALL_BUDGET || '80', 10),
  aiTimeoutMs: parseInt(process.env.AI_TIMEOUT_MS || '45000', 10),
  aiMaxAttemptsPerProvider: 2,

  // ── Storage ────────────────────────────────────────────────────────────────
  // Server-only Supabase key (bypasses RLS). Unset → local JSON file store.
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || null,
  dataDir: path.join(process.cwd(), '.data'),

  // ── Assessment policy ──────────────────────────────────────────────────────
  maxCandidateTurns: parseInt(process.env.MAX_CANDIDATE_TURNS || '30', 10),

  // ── Development affordances ────────────────────────────────────────────────
  // The client-state panel reveals the cue-unlock mechanism, which is hidden
  // assessment material. Off unless explicitly enabled, and enforced
  // server-side: the state block is simply absent from API responses when off.
  debugPanel: (process.env.DEBUG_PANEL || '').toLowerCase() === 'on',
};

export { CONFIG };

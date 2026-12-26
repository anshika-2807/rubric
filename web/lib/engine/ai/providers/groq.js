// Groq — OpenAI-compatible API. Preferred default provider: fast and free-tier
// friendly, which suits the per-turn classifier and persona calls.
//
// Model defaults are cheap-first and overridable per task via MODEL_* env vars.

import { makeOpenAICompatibleProvider } from './openai-compatible.js';

export default makeOpenAICompatibleProvider({
  name: 'groq',
  baseUrl: 'https://api.groq.com/openai/v1',
  defaultModels: {
    // Llama 3.x moved to Groq's enterprise tier (free keys get 404), Dec 2026.
    classify: 'openai/gpt-oss-20b',        // 10 booleans per turn — smallest model
    persona: 'openai/gpt-oss-120b',        // client's spoken reply
    evaluate: 'openai/gpt-oss-120b',       // once per session — best available here
  },
});

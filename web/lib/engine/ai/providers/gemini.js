// Google Gemini. Different wire format from OpenAI: system prompt is a separate
// `systemInstruction`, assistant turns are named `model`, and content is parts.

import { providerError } from './openai-compatible.js';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export default {
  name: 'gemini',

  defaultModels: {
    // "-latest" aliases follow Google's current release, so retirements
    // stop breaking us (gemini-2.0-* started returning 404).
    classify: 'gemini-flash-lite-latest',
    persona: 'gemini-flash-latest',
    evaluate: 'gemini-flash-latest',
  },

  async call({ apiKey, model, system, messages, maxTokens, json, signal }) {
    const body = {
      contents: messages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      // Newer Flash models "think" before answering, and thinking spends the
      // output budget — so give headroom or the visible answer comes back empty.
      generationConfig: { maxOutputTokens: Math.max(maxTokens * 4, 2048) },
    };
    if (system) body.systemInstruction = { parts: [{ text: system }] };
    if (json) body.generationConfig.responseMimeType = 'application/json';

    const res = await fetch(`${BASE}/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw providerError('gemini', res.status, detail);
    }

    const data = await res.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    return parts.map(p => p.text || '').join('');
  },
};

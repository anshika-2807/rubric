// Factory for providers speaking the OpenAI chat-completions wire format.
// Groq and OpenAI both do, so they share this adapter.
//
// Canonical internal message shape is Anthropic-like — a separate `system`
// string plus [{role:'user'|'assistant', content}] — so the only work here is
// prepending the system turn.

function makeOpenAICompatibleProvider({ name, baseUrl, defaultModels }) {
  return {
    name,
    defaultModels,

    async call({ apiKey, model, system, messages, maxTokens, json, signal }) {
      const body = {
        model,
        max_tokens: maxTokens,
        messages: system ? [{ role: 'system', content: system }, ...messages] : messages,
      };
      if (json) body.response_format = { type: 'json_object' };
      // gpt-oss models reason first; reasoning tokens count against max_tokens.
      // Keep reasoning short and leave room for the actual answer.
      if (model.startsWith('openai/gpt-oss')) {
        body.reasoning_effort = 'low';
        body.max_tokens = Math.max(maxTokens * 4, 2048);
      }

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${apiKey}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify(body),
        signal,
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => '');
        // Groq's strict JSON mode rejects a reply that isn't perfect JSON (400
        // json_validate_failed). The prompt already asks for JSON and the router
        // parses leniently, so retry once without strict mode instead of
        // abandoning the provider.
        if (json && res.status === 400 && detail.includes('json_validate_failed')) {
          return this.call({ apiKey, model, system, messages, maxTokens, json: false, signal });
        }
        throw providerError(name, res.status, detail);
      }

      const data = await res.json();
      return data.choices?.[0]?.message?.content || '';
    },
  };
}

// Carries the HTTP status so the router can distinguish "retry this" (429/5xx)
// from "this will never work" (401/404).
function providerError(provider, status, detail) {
  const err = new Error(`${provider} ${status}: ${String(detail).slice(0, 300)}`);
  err.status = status;
  err.provider = provider;
  return err;
}

export { makeOpenAICompatibleProvider, providerError };

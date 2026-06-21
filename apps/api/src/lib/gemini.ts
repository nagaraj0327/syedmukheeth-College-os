import { env } from "../env";

/**
 * Minimal Google Gemini client over the REST API. Rotates through the
 * configured key pool on rate-limit / transient failures so the free-tier
 * keys can ride out 429s. No SDK dependency — uses global fetch (Node 20+).
 */

export type ChatTurn = { role: "user" | "model"; text: string };

/** Thrown when no API keys are configured — lets callers degrade gracefully. */
export class AssistantDisabledError extends Error {
  constructor() {
    super("The assistant is not configured.");
    this.name = "AssistantDisabledError";
  }
}

export function assistantEnabled() {
  return env.geminiApiKeys.length > 0;
}

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

export async function askGemini(
  system: string,
  history: ChatTurn[]
): Promise<string> {
  if (!assistantEnabled()) throw new AssistantDisabledError();

  const body = {
    system_instruction: { parts: [{ text: system }] },
    contents: history.map((t) => ({
      role: t.role,
      parts: [{ text: t.text }],
    })),
    generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
  };

  let lastError = "";
  for (const key of env.geminiApiKeys) {
    try {
      const res = await fetch(
        `${ENDPOINT}/${env.geminiModel}:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      // Rate-limited / forbidden / quota — try the next key in the pool.
      if (res.status === 429 || res.status === 403) {
        lastError = `key rejected (HTTP ${res.status})`;
        continue;
      }
      if (!res.ok) {
        lastError = `Gemini error (HTTP ${res.status})`;
        continue;
      }

      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
        promptFeedback?: { blockReason?: string };
      };

      if (data.promptFeedback?.blockReason) {
        return "I can't help with that — try rephrasing your question about the college.";
      }

      const text = data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim();

      if (text) return text;
      lastError = "empty response";
    } catch (err) {
      lastError = err instanceof Error ? err.message : "network error";
    }
  }

  throw new Error(`All Gemini keys failed: ${lastError}`);
}

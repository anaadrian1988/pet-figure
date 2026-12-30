import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { UnsafeContentError } from "../errors";

let client: Anthropic | null = null;

export type AskInput = {
  model: string;
  /** Our instructions. */
  system: string;
  /** What the visitor gave. It is only ever sent as their message, never as part of our instructions. */
  message: string;
  /** The form of the answer. Lengths and colours aren't enforced by it, so the caller checks the answer. */
  schema: Record<string, unknown>;
  maxTokens: number;
};

/**
 * Claude calls (Anthropic). Only reachable through guardedCall (see lib/guard/index.ts). Anthropic deletes what is sent
 * within 30 days and doesn't train on it. A declined request throws UnsafeContentError.
 */
export const claudeProvider = {
  /** Asks once and returns the answer as data in the form of `schema`. */
  async ask({ model, system, message, schema, maxTokens }: AskInput): Promise<unknown> {
    // Reads ANTHROPIC_API_KEY. One retry at most, so a visitor never waits long and a problem never costs much.
    client ??= new Anthropic({ timeout: 12_000, maxRetries: 1 });
    const answer = await client.messages.create({
      model,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content: message }],
      // Low effort: it thinks first only when the words are difficult. Without thinking it was hardly faster, and less kind.
      output_config: { effort: "low", format: { type: "json_schema", schema } },
    });
    if (answer.stop_reason === "refusal") throw new UnsafeContentError();
    if (answer.stop_reason !== "end_turn") throw new Error(`Claude gave no usable answer: ${answer.stop_reason}`);
    const text = answer.content.findLast((block) => block.type === "text")?.text;
    if (!text) throw new Error("Claude's answer was empty");
    return JSON.parse(text);
  },
};

export type ClaudeProvider = typeof claudeProvider;

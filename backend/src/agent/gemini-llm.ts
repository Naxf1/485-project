import type { LlmClient } from './llm.js';
import { OpenAiCompatibleLlm } from './openai-compatible-llm.js';
import type { FetchLike } from './openai-compatible-llm.js';

export const DEFAULT_GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export type { FetchLike };

export interface GeminiLlmOptions {
  apiKey: string;
  model: string;
  /** Defaults to the OpenAI-compatible Gemini endpoint. */
  baseUrl?: string;
  /** Defaults to `AGENT_TIMEOUT_MS` so a hung request never outlives the run (NFR-02). */
  timeoutMs?: number;
  /** Injected in tests; defaults to the global fetch. */
  fetchImpl?: FetchLike;
}

/**
 * Real model access through Gemini's OpenAI-compatible endpoint (FR-19), including
 * replay of the thought signature Gemini attaches to every tool call.
 */
export class GeminiLlm extends OpenAiCompatibleLlm implements LlmClient {
  constructor(options: GeminiLlmOptions) {
    super({
      apiKey: options.apiKey,
      model: options.model,
      baseUrl: options.baseUrl ?? DEFAULT_GEMINI_BASE_URL,
      replayThoughtSignatures: true,
      ...(options.timeoutMs === undefined ? {} : { timeoutMs: options.timeoutMs }),
      ...(options.fetchImpl === undefined ? {} : { fetchImpl: options.fetchImpl }),
    });
  }
}

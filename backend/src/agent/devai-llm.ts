import type { LlmClient } from './llm.js';
import { OpenAiCompatibleLlm } from './openai-compatible-llm.js';
import type { FetchLike } from './openai-compatible-llm.js';

export type { FetchLike };

export interface DevaiLlmOptions {
  apiKey: string;
  model: string;
  /** DevAI's OpenAI-compatible base url, for example `https://host/v1`. Required: no default endpoint. */
  baseUrl: string;
  /** Defaults to `AGENT_TIMEOUT_MS` so a hung request never outlives the run (NFR-02). */
  timeoutMs?: number;
  /** Injected in tests; defaults to the global fetch. */
  fetchImpl?: FetchLike;
}

/**
 * Real model access through DevAI's OpenAI-compatible API (FR-19). Same wire format
 * as the Gemini adapter, without Gemini's thought-signature replay.
 */
export class DevaiLlm extends OpenAiCompatibleLlm implements LlmClient {
  constructor(options: DevaiLlmOptions) {
    super({
      apiKey: options.apiKey,
      model: options.model,
      baseUrl: options.baseUrl,
      replayThoughtSignatures: false,
      ...(options.timeoutMs === undefined ? {} : { timeoutMs: options.timeoutMs }),
      ...(options.fetchImpl === undefined ? {} : { fetchImpl: options.fetchImpl }),
    });
  }
}

import type { LlmClient } from '../agent/llm.js';
import type { Repos } from '../repositories/types.js';

export interface AppContext {
  repos: Repos;
  llm: LlmClient;
  secret: string;
  now: () => Date;
  agentTimeoutMs: number;
}

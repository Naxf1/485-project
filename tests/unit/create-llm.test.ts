import { describe, expect, it } from 'vitest';
import { createLlm } from '../../backend/src/agent/create-llm';
import { FakeLlm } from '../../backend/src/agent/fake-llm';
import { GeminiLlm } from '../../backend/src/agent/gemini-llm';
import { DevaiLlm } from '../../backend/src/agent/devai-llm';
import type { Env } from '../../backend/src/lib/env';
import { readEnv } from '../../backend/src/lib/env';

const envWith = (over: Partial<Env> = {}): Env => ({
  ...readEnv({}),
  ...over,
});

describe('createLlm — provider selection [FR-19]', () => {
  it('returns the fake model for the offline demo', () => {
    expect(createLlm(envWith())).toBeInstanceOf(FakeLlm);
  });

  it('returns the Gemini adapter when a key is configured', () => {
    const llm = createLlm(
      envWith({ llmProvider: 'gemini', llmApiKey: 'test-key-123', llmModel: 'gemini-test-flash' }),
    );

    expect(llm).toBeInstanceOf(GeminiLlm);
  });

  it('refuses to start Gemini without a key', () => {
    expect(() => createLlm(envWith({ llmProvider: 'gemini', llmApiKey: '' }))).toThrow(
      'LLM_API_KEY is required',
    );
  });


  it('still rejects a provider with no adapter', () => {
    expect(() => createLlm(envWith({ llmProvider: 'openai', llmApiKey: 'test-key-123' }))).toThrow(
      'has no adapter',
    );
  });

  it('returns the DevAI adapter when provider, key, model and base url are set', () => {
    const llm = createLlm(
      envWith({
        llmProvider: 'devai',
        llmApiKey: 'devai-test-key',
        llmModel: 'devai-chat',
        llmBaseUrl: 'https://api.devai.example/v1',
      }),
    );

    expect(llm).toBeInstanceOf(DevaiLlm);
    expect((llm as DevaiLlm).model).toBe('devai-chat');
  });

  it('refuses DevAI without a base url', () => {
    expect(() =>
      createLlm(
        envWith({ llmProvider: 'devai', llmApiKey: 'devai-test-key', llmModel: 'devai-chat' }),
      ),
    ).toThrow('LLM_BASE_URL is required');
  });

  it('refuses DevAI without a key', () => {
    expect(() =>
      createLlm(
        envWith({
          llmProvider: 'devai',
          llmApiKey: '',
          llmModel: 'devai-chat',
          llmBaseUrl: 'https://api.devai.example/v1',
        }),
      ),
    ).toThrow('LLM_API_KEY is required');
  });

  it('refuses DevAI without a model id', () => {
    expect(() =>
      createLlm(
        envWith({
          llmProvider: 'devai',
          llmApiKey: 'devai-test-key',
          llmModel: '',
          llmBaseUrl: 'https://api.devai.example/v1',
        }),
      ),
    ).toThrow('LLM_MODEL is required');
  });

  it('falls back to the default Gemini model when LLM_MODEL is unset', () => {
    const llm = createLlm(
      envWith({ llmProvider: 'gemini', llmApiKey: 'test-key-123', llmModel: '' }),
    );

    expect(llm).toBeInstanceOf(GeminiLlm);
    expect((llm as GeminiLlm).model).toBe('gemini-3.5-flash-lite');
  });

  it('keeps an explicit Gemini model', () => {
    const llm = createLlm(
      envWith({ llmProvider: 'gemini', llmApiKey: 'test-key-123', llmModel: 'gemini-3.5-flash-lite' }),
    );

    expect((llm as GeminiLlm).model).toBe('gemini-3.5-flash-lite');
  });
});

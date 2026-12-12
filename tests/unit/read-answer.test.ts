import { describe, expect, it } from 'vitest';
import { readSuggestionDraft } from '../../backend/src/agent/read-answer';

const answer = {
  category: 'HVAC',
  priority: 'High',
  possibleDuplicateOf: null,
  suggestedTechnician: 'TECH-01',
  draftReply: 'Thanks, a technician will check the AC today.',
  reason: 'The room is too hot to use.',
  needsHuman: false,
};

const json = (over: Record<string, unknown> = {}): string => JSON.stringify({ ...answer, ...over });

const read = (text: string) => {
  const result = readSuggestionDraft(text);
  if (!result.ok) throw new Error(`expected a readable answer, got: ${result.detail}`);
  return result.data;
};

describe('readSuggestionDraft — clean answers [FR-19]', () => {
  it('reads a plain JSON answer unchanged', () => {
    expect(read(json())).toEqual(answer);
  });

  it('reads JSON wrapped in a code block', () => {
    expect(read('```json\n' + json() + '\n```').category).toBe('HVAC');
  });
});

describe('readSuggestionDraft — answers from other models [FR-19]', () => {
  it('finds the JSON object inside surrounding text', () => {
    const data = read(`Here is my triage:\n${json()}\nLet me know if you need more.`);
    expect(data.priority).toBe('High');
  });

  it('ignores a think block before the answer, even one that contains braces', () => {
    const data = read(`<think>The user wants {json}. Room is hot.</think>\n${json()}`);
    expect(data.category).toBe('HVAC');
  });

  it('keeps braces that sit inside a JSON string', () => {
    const data = read(json({ reason: 'Text with {braces} inside.' }));
    expect(data.reason).toBe('Text with {braces} inside.');
  });

  it('matches category and priority whatever their capitals', () => {
    const data = read(json({ category: 'hvac', priority: 'URGENT' }));
    expect(data.category).toBe('HVAC');
    expect(data.priority).toBe('Urgent');
  });

  it('shortens an over-long reason and draft reply instead of rejecting them', () => {
    const data = read(json({ reason: 'word '.repeat(100), draftReply: 'reply '.repeat(100) }));
    expect(data.reason.length).toBeLessThanOrEqual(240);
    expect(data.draftReply.length).toBeLessThanOrEqual(300);
    expect(data.reason.endsWith('…')).toBe(true);
  });

  it('treats empty or "none" ids as no suggestion', () => {
    const data = read(json({ suggestedTechnician: '', possibleDuplicateOf: 'none' }));
    expect(data.suggestedTechnician).toBeNull();
    expect(data.possibleDuplicateOf).toBeNull();
  });

  it('reads needsHuman given as text', () => {
    expect(read(json({ needsHuman: 'true' })).needsHuman).toBe(true);
  });
});

describe('readSuggestionDraft — still refused [FR-10, FR-19]', () => {
  it('refuses a category that is not on the list and says why', () => {
    const result = readSuggestionDraft(json({ category: 'Roofing' }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.detail).toContain('category');
  });

  it('refuses text with no JSON object', () => {
    const result = readSuggestionDraft('I think this is an HVAC problem.');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.detail).toBe('no JSON object in the answer');
  });

  it('refuses broken JSON', () => {
    const result = readSuggestionDraft('{"category": "HVAC", ');
    expect(result.ok).toBe(false);
  });

  it('refuses an empty reason', () => {
    const result = readSuggestionDraft(json({ reason: '  ' }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.detail).toContain('reason');
  });
});

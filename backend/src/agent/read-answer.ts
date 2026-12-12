import { z } from 'zod';
import { CATEGORIES, MAX_REPLY_LENGTH, PRIORITIES } from '../lib/constants.js';

const MAX_REASON_LENGTH = 240;

export const SuggestionDraftSchema = z.object({
  category: z.enum(CATEGORIES),
  priority: z.enum(PRIORITIES),
  possibleDuplicateOf: z.string().nullable().optional(),
  suggestedTechnician: z.string().nullable().optional(),
  draftReply: z.string().min(1).max(MAX_REPLY_LENGTH),
  reason: z.string().min(1).max(MAX_REASON_LENGTH),
  needsHuman: z.boolean().optional(),
});

export type SuggestionDraft = z.infer<typeof SuggestionDraftSchema>;

export type ReadResult = { ok: true; data: SuggestionDraft } | { ok: false; detail: string };

/**
 * Return the first complete `{...}` object in `text`, skipping braces inside JSON strings.
 * Models other than Gemini often wrap the answer in prose or a code block.
 */
function firstJsonObject(text: string): string | null {
  const start = text.indexOf('{');
  if (start < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) return text.slice(start, index + 1);
    }
  }
  return null;
}

/** Match a value to one of `options`, ignoring capitals and surrounding spaces. */
function matchOption<T extends string>(value: unknown, options: readonly T[]): unknown {
  if (typeof value !== 'string') return value;
  const wanted = value.trim().toLowerCase();
  return options.find((option) => option.toLowerCase() === wanted) ?? value;
}

/** Cut text to `max` characters at a word break, ending with an ellipsis. */
function shorten(value: unknown, max: number): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (trimmed.length <= max) return trimmed;
  const cut = trimmed.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max / 2 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** Empty strings and words like "none" mean the model has no id to suggest. */
function optionalId(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' || /^(none|null|n\/a)$/i.test(trimmed) ? null : trimmed;
}

function flag(value: unknown): unknown {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}

/**
 * Read the model's final answer leniently (FR-19) while keeping every safety rule (FR-10):
 * an unknown category or priority is still refused, and only text length and formatting are
 * tidied. On failure `detail` says what was wrong; it is stored in the agent run, never shown
 * to reporters.
 */
export function readSuggestionDraft(text: string): ReadResult {
  const withoutThinking = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
  const candidate = firstJsonObject(withoutThinking);
  if (!candidate) return { ok: false, detail: 'no JSON object in the answer' };

  let raw: unknown;
  try {
    raw = JSON.parse(candidate);
  } catch {
    return { ok: false, detail: 'the JSON in the answer is broken' };
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ok: false, detail: 'the answer is not a JSON object' };
  }

  const fields = raw as Record<string, unknown>;
  const parsed = SuggestionDraftSchema.safeParse({
    ...fields,
    category: matchOption(fields.category, CATEGORIES),
    priority: matchOption(fields.priority, PRIORITIES),
    possibleDuplicateOf: optionalId(fields.possibleDuplicateOf),
    suggestedTechnician: optionalId(fields.suggestedTechnician),
    draftReply: shorten(fields.draftReply, MAX_REPLY_LENGTH),
    reason: shorten(fields.reason, MAX_REASON_LENGTH),
    needsHuman: flag(fields.needsHuman),
  });

  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'answer'}: ${issue.message}`)
      .join('; ');
    return { ok: false, detail: detail.slice(0, 200) };
  }
  return { ok: true, data: parsed.data };
}

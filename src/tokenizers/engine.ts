import { getEncoding, type Tiktoken, type TiktokenEncoding } from 'js-tiktoken';
import { AutoTokenizer, env, type PreTrainedTokenizer } from '@huggingface/transformers';
import type { TokenizerEntry } from './catalog';

// Always fetch Hugging Face tokenizers from the Hub (never probe local /models/)
env.allowLocalModels = false;

export interface EncodeResult {
  tokens: number[];
  pieces: string[];
}

export interface DecodeResult {
  text: string;
  totalCount: number;
  validCount: number;
  outOfRangeCount: number;
}

const tiktokenCache = new Map<string, Tiktoken>();
const hfCache = new Map<string, PreTrainedTokenizer>();
const hfInFlight = new Map<string, Promise<PreTrainedTokenizer>>();

function getTiktoken(encodingName: string): Tiktoken {
  let enc = tiktokenCache.get(encodingName);
  if (!enc) {
    enc = getEncoding(encodingName as TiktokenEncoding);
    tiktokenCache.set(encodingName, enc);
  }
  return enc;
}

async function getHFTokenizer(repoId: string): Promise<PreTrainedTokenizer> {
  const cached = hfCache.get(repoId);
  if (cached) return cached;

  const pending = hfInFlight.get(repoId);
  if (pending) return pending;

  const promise = AutoTokenizer.from_pretrained(repoId)
    .then((tok) => {
      hfCache.set(repoId, tok);
      hfInFlight.delete(repoId);
      return tok;
    })
    .catch((err) => {
      hfInFlight.delete(repoId);
      throw err;
    });

  hfInFlight.set(repoId, promise);
  return promise;
}

export function isTokenizerLoaded(entry: TokenizerEntry): boolean {
  if (entry.backend === 'tiktoken') return true;
  return hfCache.has(entry.source);
}

export async function preloadTokenizer(entry: TokenizerEntry): Promise<void> {
  if (entry.backend === 'tiktoken') {
    getTiktoken(entry.source);
    return;
  }
  await getHFTokenizer(entry.source);
}

export async function encodeText(entry: TokenizerEntry, text: string): Promise<EncodeResult> {
  if (!text) {
    return { tokens: [], pieces: [] };
  }

  if (entry.backend === 'tiktoken') {
    const enc = getTiktoken(entry.source);
    const tokens = enc.encode(text, 'all');
    const pieces = tokens.map((id) => {
      try {
        return enc.decode([id]);
      } catch {
        return `[#${id}]`;
      }
    });
    return { tokens, pieces };
  }

  const tok = await getHFTokenizer(entry.source);
  const tokens = tok.encode(text, { add_special_tokens: false });
  const pieces = tokens.map((id) => {
    try {
      return tok.decode([id], { skip_special_tokens: false });
    } catch {
      return `[#${id}]`;
    }
  });
  return { tokens, pieces };
}

export async function decodeTokens(entry: TokenizerEntry, tokens: number[]): Promise<DecodeResult> {
  if (tokens.length === 0) {
    return { text: '', totalCount: 0, validCount: 0, outOfRangeCount: 0 };
  }

  if (entry.backend === 'tiktoken') {
    const enc = getTiktoken(entry.source);
    try {
      // Fast path when all tokens are valid for this encoding
      const text = enc.decode(tokens);
      return {
        text,
        totalCount: tokens.length,
        validCount: tokens.length,
        outOfRangeCount: 0,
      };
    } catch {
      // Graceful fallback: decode token-by-token and flag out-of-range IDs
      let validCount = 0;
      let outOfRangeCount = 0;
      const chunks: string[] = [];
      let validRun: number[] = [];

      const flushRun = () => {
        if (validRun.length === 0) return;
        try {
          chunks.push(enc.decode(validRun));
        } catch {
          for (const id of validRun) {
            try {
              chunks.push(enc.decode([id]));
            } catch {
              chunks.push('\uFFFD');
            }
          }
        }
        validRun = [];
      };

      for (const id of tokens) {
        try {
          enc.decode([id]);
          validCount++;
          validRun.push(id);
        } catch {
          flushRun();
          outOfRangeCount++;
          chunks.push('\uFFFD');
        }
      }
      flushRun();

      return {
        text: chunks.join(''),
        totalCount: tokens.length,
        validCount,
        outOfRangeCount,
      };
    }
  }

  const tok = await getHFTokenizer(entry.source);
  const maxId =
    typeof tok.model?.vocab?.length === 'number' && tok.model.vocab.length > 0
      ? tok.model.vocab.length - 1
      : entry.vocabSize > 0
        ? entry.vocabSize - 1
        : Number.MAX_SAFE_INTEGER;

  let validCount = 0;
  let outOfRangeCount = 0;
  const chunks: string[] = [];
  let validRun: number[] = [];

  const flushRun = () => {
    if (validRun.length === 0) return;
    try {
      chunks.push(tok.decode(validRun, { skip_special_tokens: false }));
    } catch {
      chunks.push('\uFFFD'.repeat(validRun.length));
    }
    validRun = [];
  };

  for (const id of tokens) {
    if (!Number.isInteger(id) || id < 0 || id > maxId) {
      flushRun();
      outOfRangeCount++;
      chunks.push('\uFFFD');
    } else {
      validCount++;
      validRun.push(id);
    }
  }
  flushRun();

  return {
    text: chunks.join(''),
    totalCount: tokens.length,
    validCount,
    outOfRangeCount,
  };
}

/**
 * Parses token IDs from JSON arrays ("[1, 2, 3]"), comma-separated, or whitespace-separated strings.
 */
export function parseTokenInput(raw: string): number[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  const matches = trimmed.match(/\d+/g);
  if (!matches) return [];

  const result: number[] = [];
  for (const m of matches) {
    const num = Number.parseInt(m, 10);
    if (Number.isSafeInteger(num) && num >= 0) {
      result.push(num);
    }
  }
  return result;
}

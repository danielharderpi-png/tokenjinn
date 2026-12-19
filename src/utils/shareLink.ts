/**
 * Compact URL-safe encoding for mystery token links.
 * Uses unsigned LEB128 varints packed into Base64URL so token arrays stay short in URLs.
 * Crucially, the tokenizer ID is NOT stored in the link — the recipient must pick the right model!
 */

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function packTokensToPayload(tokens: number[]): string {
  const out: number[] = [];
  for (const raw of tokens) {
    let val = Math.max(0, Math.floor(raw)) >>> 0;
    while (val >= 0x80) {
      out.push((val & 0x7f) | 0x80);
      val >>>= 7;
    }
    out.push(val);
  }
  return toBase64Url(new Uint8Array(out));
}

export function unpackTokensFromPayload(payload: string): number[] {
  if (!payload) return [];
  const bytes = fromBase64Url(payload);
  const tokens: number[] = [];
  let val = 0;
  let shift = 0;
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    val |= (b & 0x7f) << shift;
    if ((b & 0x80) === 0) {
      tokens.push(val >>> 0);
      val = 0;
      shift = 0;
    } else {
      shift += 7;
      if (shift > 35) {
        throw new Error('Corrupted mystery link payload');
      }
    }
  }
  if (shift > 0) {
    throw new Error('Corrupted mystery link payload');
  }
  return tokens;
}

export interface MysteryLinkData {
  tokens: number[];
  hint?: string;
}

export function buildMysteryLink(tokens: number[], hint?: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  const params = new URLSearchParams();
  params.set('m', packTokensToPayload(tokens));
  if (hint && hint.trim()) {
    params.set('h', hint.trim().slice(0, 60));
  }
  url.hash = params.toString();
  return url.toString();
}

export function readMysteryLinkFromUrl(): MysteryLinkData | null {
  try {
    const rawHash = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash;
    const hashParams = new URLSearchParams(rawHash);
    const searchParams = new URLSearchParams(window.location.search);

    const payload = hashParams.get('m') ?? searchParams.get('m');
    if (!payload) return null;

    const tokens = unpackTokensFromPayload(payload);
    if (tokens.length === 0) return null;

    const hint = hashParams.get('h') ?? searchParams.get('h') ?? undefined;
    return { tokens, hint };
  } catch {
    return null;
  }
}

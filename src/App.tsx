import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Eye,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  MessageSquarePlus,
  Sparkles,
  Unlock,
} from 'lucide-react';
import {
  DEFAULT_TOKENIZER_ID,
  TOKENIZER_CATALOG,
  type TokenizerEntry,
} from './tokenizers/catalog';
import {
  decodeTokens,
  encodeText,
  parseTokenInput,
  type DecodeResult,
  type EncodeResult,
} from './tokenizers/engine';
import { buildMysteryLink, readMysteryLinkFromUrl } from './utils/shareLink';
import { TokenizerPicker } from './components/TokenizerPicker';

type Mode = 'encode' | 'decode';

const SAMPLE_MESSAGES: { label: string; text: string }[] = [
  { label: 'Secret Note', text: 'Meet me at midnight by the neon arcade. Bring snacks!' },
  { label: 'Español', text: '¡Hola! ¿Puedes descifrar este mensaje secreto?' },
  { label: '日本語', text: '秘密のメッセージへようこそ！解読できるかな？' },
  { label: 'العربية', text: 'مرحباً! هل يمكنك فك تشفير هذه الرسالة؟' },
  { label: 'Emoji + Code', text: 'const jinn = "🧞‍♂️✨"; // unlock the magic!' },
];

const CHIP_PALETTE = [
  '#FFE066',
  '#FFADAD',
  '#A0C4FF',
  '#CAFFBF',
  '#BDB2FF',
  '#FFD6A5',
  '#9BF6FF',
  '#FFC6FF',
];

function formatTokenArray(tokens: number[]): string {
  return `[${tokens.join(', ')}]`;
}

export function App() {
  const [catalog, setCatalog] = useState<TokenizerEntry[]>(TOKENIZER_CATALOG);
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_TOKENIZER_ID);
  const [mode, setMode] = useState<Mode>('encode');

  // Encode state
  const [plainInput, setPlainInput] = useState<string>(SAMPLE_MESSAGES[0].text);
  const [encodeResult, setEncodeResult] = useState<EncodeResult>({ tokens: [], pieces: [] });
  const [hintText, setHintText] = useState<string>('');
  const [showBreakdown, setShowBreakdown] = useState<boolean>(true);

  // Decode state
  const [tokenInput, setTokenInput] = useState<string>('');
  const [decodeResult, setDecodeResult] = useState<DecodeResult>({
    text: '',
    totalCount: 0,
    validCount: 0,
    outOfRangeCount: 0,
  });
  const [incomingHint, setIncomingHint] = useState<string | undefined>(undefined);
  const [fromMysteryLink, setFromMysteryLink] = useState<boolean>(false);

  // Status & UI feedback
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedTarget, setCopiedTarget] = useState<'tokens' | 'link' | 'decoded' | null>(null);
  const [ringSpinCount, setRingSpinCount] = useState<number>(0);

  const requestCounter = useRef(0);

  const selectedTokenizer = useMemo(
    () => catalog.find((t) => t.id === selectedId) ?? catalog[0],
    [catalog, selectedId]
  );

  // Load mystery link from URL on initial visit or hash change
  useEffect(() => {
    const loadFromUrl = () => {
      const data = readMysteryLinkFromUrl();
      if (data) {
        setMode('decode');
        setTokenInput(formatTokenArray(data.tokens));
        setIncomingHint(data.hint);
        setFromMysteryLink(true);
      }
    };
    loadFromUrl();
    window.addEventListener('hashchange', loadFromUrl);
    return () => window.removeEventListener('hashchange', loadFromUrl);
  }, []);

  // Run live encoding or decoding whenever input, mode, or selected tokenizer changes
  useEffect(() => {
    const reqId = ++requestCounter.current;
    let cancelled = false;

    const run = async () => {
      setError(null);

      if (mode === 'encode') {
        if (!plainInput) {
          setEncodeResult({ tokens: [], pieces: [] });
          setLoading(false);
          return;
        }
        setLoading(selectedTokenizer.backend === 'huggingface');
        try {
          const res = await encodeText(selectedTokenizer, plainInput);
          if (!cancelled && reqId === requestCounter.current) {
            setEncodeResult(res);
          }
        } catch (err) {
          if (!cancelled && reqId === requestCounter.current) {
            setError(
              err instanceof Error
                ? `Could not load tokenizer "${selectedTokenizer.source}": ${err.message}`
                : 'Failed to encode with this tokenizer.'
            );
          }
        } finally {
          if (!cancelled && reqId === requestCounter.current) {
            setLoading(false);
          }
        }
      } else {
        const parsed = parseTokenInput(tokenInput);
        if (parsed.length === 0) {
          setDecodeResult({ text: '', totalCount: 0, validCount: 0, outOfRangeCount: 0 });
          setLoading(false);
          return;
        }
        setLoading(selectedTokenizer.backend === 'huggingface');
        try {
          const res = await decodeTokens(selectedTokenizer, parsed);
          if (!cancelled && reqId === requestCounter.current) {
            setDecodeResult(res);
          }
        } catch (err) {
          if (!cancelled && reqId === requestCounter.current) {
            setError(
              err instanceof Error
                ? `Could not load tokenizer "${selectedTokenizer.source}": ${err.message}`
                : 'Failed to decode with this tokenizer.'
            );
          }
        } finally {
          if (!cancelled && reqId === requestCounter.current) {
            setLoading(false);
          }
        }
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [mode, plainInput, tokenInput, selectedTokenizer]);

  const handleSelectTokenizer = (entry: TokenizerEntry) => {
    setSelectedId(entry.id);
    setRingSpinCount((c) => c + 1);
  };

  const handleAddCustomTokenizer = (repoId: string) => {
    const id = `custom/${repoId}`;
    const existing = catalog.find((item) => item.id === id || item.source === repoId);
    if (existing) {
      handleSelectTokenizer(existing);
      return;
    }
    const newEntry: TokenizerEntry = {
      id,
      name: repoId.split('/').pop() || repoId,
      family: 'Custom Hugging Face',
      backend: 'huggingface',
      source: repoId,
      models: `Hugging Face repo: ${repoId}`,
      vocabSize: 0,
      algorithm: 'BPE',
      badgeColor: '#ff5a5f',
      custom: true,
    };
    setCatalog((prev) => [newEntry, ...prev]);
    handleSelectTokenizer(newEntry);
  };

  const handleRandomize = () => {
    const others = catalog.filter((t) => t.id !== selectedId);
    if (others.length === 0) return;
    const pick = others[Math.floor(Math.random() * others.length)];
    handleSelectTokenizer(pick);
  };

  const copyToClipboard = async (text: string, target: 'tokens' | 'link' | 'decoded') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget((curr) => (curr === target ? null : curr)), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget((curr) => (curr === target ? null : curr)), 1800);
    }
  };

  const handleCopyTokens = () => {
    if (encodeResult.tokens.length === 0) return;
    copyToClipboard(formatTokenArray(encodeResult.tokens), 'tokens');
  };

  const handleCopyMysteryLink = () => {
    if (encodeResult.tokens.length === 0) return;
    const link = buildMysteryLink(encodeResult.tokens, hintText);
    copyToClipboard(link, 'link');
  };

  const handleTestAsRecipient = () => {
    if (encodeResult.tokens.length === 0) return;
    setTokenInput(formatTokenArray(encodeResult.tokens));
    setIncomingHint(hintText.trim() || undefined);
    setFromMysteryLink(true);
    setMode('decode');
    // Pick a different instant tokenizer so the user immediately sees the "wrong dial" scramble!
    const alt = catalog.find((t) => t.instant && t.id !== selectedId);
    if (alt) {
      handleSelectTokenizer(alt);
    }
  };

  const handleReply = () => {
    setPlainInput('');
    setFromMysteryLink(false);
    setIncomingHint(undefined);
    setMode('encode');
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const formattedTokens = useMemo(
    () => formatTokenArray(encodeResult.tokens),
    [encodeResult.tokens]
  );

  const parsedDecodeTokens = useMemo(() => parseTokenInput(tokenInput), [tokenInput]);

  return (
    <div className="page-shell">
      <div className="bg-confetti" aria-hidden="true" />

      <header className="hero-header">
        <div className="brand-lockup">
          <div
            className="decoder-emblem"
            style={{ transform: `rotate(${ringSpinCount * 72}deg)` }}
            title="TokenJinn Secret Decoder Ring"
          >
            <svg viewBox="0 0 64 64" width="52" height="52" fill="none">
              <circle cx="32" cy="32" r="28" fill="#FFB703" stroke="#1E1B4B" strokeWidth="3.5" />
              <circle
                cx="32"
                cy="32"
                r="20"
                fill="#7C3AED"
                stroke="#1E1B4B"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <circle cx="32" cy="32" r="11" fill="#06D6A0" stroke="#1E1B4B" strokeWidth="3" />
              <circle cx="32" cy="32" r="4" fill="#FFFBF5" stroke="#1E1B4B" strokeWidth="2.5" />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">
              Token<span>Jinn</span>
            </h1>
            <p className="brand-tagline">
              The secret decoder ring for LLM tokenizers. Pick a dial, scramble your words, share a
              mystery link.
            </p>
          </div>
        </div>

        <nav className="mode-switch" aria-label="Mode">
          <button
            type="button"
            className={`mode-tab ${mode === 'encode' ? 'is-active encode' : ''}`}
            onClick={() => setMode('encode')}
          >
            <Lock size={17} />
            Encode Message
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'decode' ? 'is-active decode' : ''}`}
            onClick={() => setMode('decode')}
          >
            <Unlock size={17} />
            Decipher Tokens
          </button>
        </nav>
      </header>

      <main className="main-card">
        {/* Tokenizer Dial Section */}
        <section className="dial-section">
          <div className="section-label-row">
            <span className="section-label">
              <KeyRound size={16} />
              {mode === 'encode' ? '1. Pick your Tokenizer Dial' : '1. Dial in the Tokenizer Key'}
            </span>
            <span className="catalog-count">{catalog.length} libraries + any HF repo</span>
          </div>

          <TokenizerPicker
            catalog={catalog}
            selected={selectedTokenizer}
            loading={loading}
            onSelect={handleSelectTokenizer}
            onAddCustom={handleAddCustomTokenizer}
            onRandomize={handleRandomize}
          />

          {error && (
            <div className="alert-box alert-error" role="alert">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
          )}
        </section>

        {/* ENCODE MODE */}
        {mode === 'encode' ? (
          <div className="workspace-grid">
            <section className="panel panel-input">
              <div className="section-label-row">
                <label htmlFor="plain-input" className="section-label">
                  2. Write in any human language
                </label>
                <span className="stat-pill">{plainInput.length} chars</span>
              </div>

              <div className="sample-row">
                {SAMPLE_MESSAGES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    className="sample-chip"
                    onClick={() => setPlainInput(sample.text)}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <textarea
                id="plain-input"
                className="text-box"
                rows={5}
                value={plainInput}
                onChange={(e) => setPlainInput(e.target.value)}
                placeholder="Type a secret message in English, Español, 日本語, العربية, emojis..."
              />

              {encodeResult.pieces.length > 0 && (
                <div className="breakdown-box">
                  <div className="breakdown-header">
                    <span className="breakdown-title">
                      <Sparkles size={14} /> Token slices ({encodeResult.tokens.length} tokens)
                    </span>
                    <button
                      type="button"
                      className="link-toggle"
                      onClick={() => setShowBreakdown((v) => !v)}
                    >
                      {showBreakdown ? 'Hide slices' : 'Show slices'}
                    </button>
                  </div>
                  {showBreakdown && (
                    <div className="token-chips">
                      {encodeResult.pieces.map((piece, idx) => (
                        <span
                          key={`${idx}-${encodeResult.tokens[idx]}`}
                          className="token-chip"
                          style={{
                            backgroundColor: CHIP_PALETTE[idx % CHIP_PALETTE.length],
                          }}
                          title={`Token ID: ${encodeResult.tokens[idx]}`}
                        >
                          <span className="chip-text">
                            {piece.replace(/ /g, '·').replace(/\n/g, '↵')}
                          </span>
                          <span className="chip-id">{encodeResult.tokens[idx]}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="panel panel-output">
              <div className="section-label-row">
                <span className="section-label">3. Tokenized Secret</span>
                <span className="stat-pill stat-accent">
                  {loading ? 'Loading dial...' : `${encodeResult.tokens.length} tokens`}
                </span>
              </div>

              <div className="token-output-box" aria-live="polite">
                {loading ? (
                  <div className="loading-state">
                    <Loader2 className="spin-icon" size={22} />
                    <span>Fetching {selectedTokenizer.name} from Hugging Face Hub...</span>
                  </div>
                ) : encodeResult.tokens.length > 0 ? (
                  <code className="token-code">{formattedTokens}</code>
                ) : (
                  <span className="placeholder-note">
                    Your tokenized message will appear here on the spot...
                  </span>
                )}
              </div>

              <div className="action-row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleCopyTokens}
                  disabled={encodeResult.tokens.length === 0 || loading}
                >
                  {copiedTarget === 'tokens' ? <Check size={17} /> : <Copy size={17} />}
                  {copiedTarget === 'tokens' ? 'Copied Tokens!' : 'Copy Token IDs'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleTestAsRecipient}
                  disabled={encodeResult.tokens.length === 0 || loading}
                  title="Preview what happens when someone decodes with the wrong tokenizer"
                >
                  <Eye size={17} />
                  Test Wrong Dial
                </button>
              </div>

              {/* Shareable Mystery Link Box */}
              <div className="mystery-card">
                <div className="mystery-header">
                  <Link2 size={18} />
                  <div>
                    <div className="mystery-title">Shareable Mystery Link</div>
                    <div className="mystery-sub">
                      Sends only the tokens — never the model ID. Your friend has to pick{' '}
                      <strong>{selectedTokenizer.name}</strong> to read it!
                    </div>
                  </div>
                </div>

                <div className="mystery-controls">
                  <input
                    type="text"
                    className="mystery-hint-input"
                    value={hintText}
                    onChange={(e) => setHintText(e.target.value)}
                    maxLength={60}
                    placeholder="Optional clue (e.g. 'OpenAI flagship' or 'Meta 3')"
                  />
                  <button
                    type="button"
                    className="btn-mystery"
                    onClick={handleCopyMysteryLink}
                    disabled={encodeResult.tokens.length === 0 || loading}
                  >
                    {copiedTarget === 'link' ? <Check size={17} /> : <Link2 size={17} />}
                    {copiedTarget === 'link' ? 'Link Copied!' : 'Copy Mystery Link'}
                  </button>
                </div>
              </div>
            </section>
          </div>
        ) : (
          /* DECODE MODE */
          <div className="workspace-grid">
            <section className="panel panel-input">
              {fromMysteryLink && (
                <div className="mystery-banner">
                  <Sparkles size={18} />
                  <div>
                    <strong>Mystery message received!</strong> Pick the right tokenizer dial above
                    to decipher it.
                    {incomingHint && (
                      <div className="incoming-hint">
                        Sender&apos;s clue: <span>&ldquo;{incomingHint}&rdquo;</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="section-label-row">
                <label htmlFor="token-input" className="section-label">
                  2. Paste Token IDs
                </label>
                <span className="stat-pill">{parsedDecodeTokens.length} IDs detected</span>
              </div>

              <textarea
                id="token-input"
                className="text-box mono"
                rows={6}
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Paste tokens like [9906, 11, 1268, 527, 499, 30] or 9906 11 1268..."
              />

              <p className="helper-note">
                Accepts JSON arrays, comma-separated, or space-separated numbers. Try switching
                tokenizers above to see how the decoded message morphs!
              </p>
            </section>

            <section className="panel panel-output">
              <div className="section-label-row">
                <span className="section-label">3. Deciphered Message</span>
                {decodeResult.outOfRangeCount > 0 ? (
                  <span className="stat-pill stat-warn">
                    {decodeResult.outOfRangeCount} out-of-range
                  </span>
                ) : decodeResult.totalCount > 0 ? (
                  <span className="stat-pill stat-ok">
                    All {decodeResult.totalCount} IDs in vocab
                  </span>
                ) : null}
              </div>

              {decodeResult.outOfRangeCount > 0 && (
                <div className="alert-box alert-warn">
                  <AlertTriangle size={18} />
                  <span>
                    <strong>Wrong dial?</strong> {decodeResult.outOfRangeCount} of{' '}
                    {decodeResult.totalCount} token IDs don&apos;t exist in{' '}
                    <strong>{selectedTokenizer.name}</strong>. Try a tokenizer with a larger
                    vocabulary!
                  </span>
                </div>
              )}

              <div className="decoded-output-box" aria-live="polite">
                {loading ? (
                  <div className="loading-state">
                    <Loader2 className="spin-icon" size={22} />
                    <span>Fetching {selectedTokenizer.name} from Hugging Face Hub...</span>
                  </div>
                ) : decodeResult.text ? (
                  <div className="decoded-text">{decodeResult.text}</div>
                ) : (
                  <span className="placeholder-note">
                    Paste token IDs on the left and spin the tokenizer dial to decipher...
                  </span>
                )}
              </div>

              <div className="action-row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => copyToClipboard(decodeResult.text, 'decoded')}
                  disabled={!decodeResult.text || loading}
                >
                  {copiedTarget === 'decoded' ? <Check size={17} /> : <Copy size={17} />}
                  {copiedTarget === 'decoded' ? 'Copied!' : 'Copy Deciphered Text'}
                </button>
                <button type="button" className="btn-secondary" onClick={handleReply}>
                  <MessageSquarePlus size={17} />
                  Write a Reply
                </button>
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="page-footer">
        <span>
          100% client-side in your browser · OpenAI tokenizers run offline via{' '}
          <code>js-tiktoken</code> · Open-weight models load on demand via{' '}
          <code>@huggingface/transformers</code>
        </span>
      </footer>
    </div>
  );
}

export default App;

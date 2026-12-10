import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Cloud,
  Dices,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import { getFamilies, type TokenizerEntry } from '../tokenizers/catalog';
import { isTokenizerLoaded } from '../tokenizers/engine';

interface TokenizerPickerProps {
  catalog: TokenizerEntry[];
  selected: TokenizerEntry;
  loading: boolean;
  onSelect: (entry: TokenizerEntry) => void;
  onAddCustom: (repoId: string) => void;
  onRandomize: () => void;
}

export function TokenizerPicker({
  catalog,
  selected,
  loading,
  onSelect,
  onAddCustom,
  onRandomize,
}: TokenizerPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [customRepo, setCustomRepo] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 30);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.family.toLowerCase().includes(q) ||
        item.models.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.algorithm.toLowerCase().includes(q)
    );
  }, [catalog, query]);

  const families = useMemo(() => getFamilies(filtered), [filtered]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customRepo.trim().replace(/^https?:\/\/huggingface\.co\//i, '').replace(/\/+$/, '');
    if (!cleaned || !cleaned.includes('/')) return;
    onAddCustom(cleaned);
    setCustomRepo('');
    setOpen(false);
  };

  return (
    <div className="picker-wrapper" ref={containerRef}>
      <div className="picker-row">
        <button
          type="button"
          className={`picker-trigger ${open ? 'is-open' : ''}`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="listbox"
        >
          <span
            className="picker-dot"
            style={{ backgroundColor: selected.badgeColor }}
            aria-hidden="true"
          />
          <div className="picker-trigger-text">
            <div className="picker-trigger-top">
              <span className="picker-family">{selected.family}</span>
              <span className="picker-name">{selected.name}</span>
              <span className="pill pill-algo">{selected.algorithm}</span>
              {selected.vocabSize > 0 && (
                <span className="pill pill-vocab">
                  {(selected.vocabSize / 1000).toFixed(0)}k vocab
                </span>
              )}
            </div>
            <div className="picker-models">{selected.models}</div>
          </div>
          <div className="picker-trigger-right">
            {loading ? (
              <Loader2 className="spin-icon" size={18} />
            ) : (
              <ChevronDown
                size={20}
                style={{
                  transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              />
            )}
          </div>
        </button>

        <button
          type="button"
          className="btn-icon-fun"
          onClick={onRandomize}
          title="Spin the dial (pick a random tokenizer)"
          aria-label="Pick a random tokenizer"
        >
          <Dices size={20} />
          <span className="btn-icon-label">Spin</span>
        </button>
      </div>

      {open && (
        <div className="picker-dropdown" role="listbox">
          <div className="picker-search-bar">
            <Search size={16} className="picker-search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${catalog.length} tokenizers (GPT-4o, Llama, Gemma, Qwen, BERT...)`}
              className="picker-search-input"
            />
          </div>

          <div className="picker-list">
            {families.length === 0 ? (
              <div className="picker-empty">
                No preset matches <strong>"{query}"</strong> — try loading it as a custom Hugging Face
                model ID below!
              </div>
            ) : (
              families.map((family) => {
                const items = filtered.filter((item) => item.family === family);
                return (
                  <div key={family} className="picker-group">
                    <div className="picker-group-title">{family}</div>
                    {items.map((item) => {
                      const isSelected = item.id === selected.id;
                      const cached = isTokenizerLoaded(item);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`picker-option ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => {
                            onSelect(item);
                            setOpen(false);
                          }}
                        >
                          <span
                            className="picker-dot small"
                            style={{ backgroundColor: item.badgeColor }}
                          />
                          <div className="picker-option-main">
                            <div className="picker-option-title">
                              <span>{item.name}</span>
                              <span className="pill pill-algo tiny">{item.algorithm}</span>
                              {item.instant ? (
                                <span className="pill pill-instant tiny">
                                  <Zap size={10} /> Instant
                                </span>
                              ) : cached ? (
                                <span className="pill pill-cached tiny">
                                  <Sparkles size={10} /> Ready
                                </span>
                              ) : (
                                <span className="pill pill-cloud tiny">
                                  <Cloud size={10} /> HF Hub
                                </span>
                              )}
                            </div>
                            <div className="picker-option-sub">
                              {item.models} · <code>{item.source}</code>
                            </div>
                          </div>
                          {isSelected && <Check size={18} className="picker-check" />}
                        </button>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>

          <form className="picker-custom-form" onSubmit={handleCustomSubmit}>
            <div className="picker-custom-label">
              Or load <strong>any</strong> public Hugging Face tokenizer:
            </div>
            <div className="picker-custom-row">
              <input
                type="text"
                value={customRepo}
                onChange={(e) => setCustomRepo(e.target.value)}
                placeholder="owner/model-name (e.g. facebook/bart-large)"
                className="picker-custom-input"
              />
              <button
                type="submit"
                className="btn-custom-add"
                disabled={!customRepo.trim().includes('/')}
              >
                <Plus size={16} /> Load
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

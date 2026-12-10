export type TokenizerBackend = 'tiktoken' | 'huggingface';

export interface TokenizerEntry {
  id: string;
  name: string;
  family: string;
  backend: TokenizerBackend;
  /** For tiktoken: encoding name (e.g. 'o200k_base'). For HF: repo id (e.g. 'Xenova/llama-3-tokenizer'). */
  source: string;
  models: string;
  vocabSize: number;
  algorithm: 'BPE' | 'SentencePiece' | 'WordPiece' | 'Unigram';
  badgeColor: string;
  instant?: boolean;
  custom?: boolean;
}

export const TOKENIZER_CATALOG: TokenizerEntry[] = [
  // OpenAI (Instant built-in via js-tiktoken)
  {
    id: 'openai/o200k_base',
    name: 'o200k_base',
    family: 'OpenAI',
    backend: 'tiktoken',
    source: 'o200k_base',
    models: 'GPT-4o, GPT-4o-mini, o1, o3, o4-mini',
    vocabSize: 200019,
    algorithm: 'BPE',
    badgeColor: '#10b981',
    instant: true,
  },
  {
    id: 'openai/cl100k_base',
    name: 'cl100k_base',
    family: 'OpenAI',
    backend: 'tiktoken',
    source: 'cl100k_base',
    models: 'GPT-4, GPT-4 Turbo, GPT-3.5 Turbo',
    vocabSize: 100277,
    algorithm: 'BPE',
    badgeColor: '#10b981',
    instant: true,
  },
  {
    id: 'openai/p50k_base',
    name: 'p50k_base',
    family: 'OpenAI',
    backend: 'tiktoken',
    source: 'p50k_base',
    models: 'Codex, text-davinci-002 / 003',
    vocabSize: 50281,
    algorithm: 'BPE',
    badgeColor: '#10b981',
    instant: true,
  },
  {
    id: 'openai/p50k_edit',
    name: 'p50k_edit',
    family: 'OpenAI',
    backend: 'tiktoken',
    source: 'p50k_edit',
    models: 'text-davinci-edit-001, code-davinci-edit',
    vocabSize: 50281,
    algorithm: 'BPE',
    badgeColor: '#10b981',
    instant: true,
  },
  {
    id: 'openai/r50k_base',
    name: 'r50k_base',
    family: 'OpenAI',
    backend: 'tiktoken',
    source: 'r50k_base',
    models: 'GPT-3 (davinci, curie, babbage, ada) & GPT-2',
    vocabSize: 50257,
    algorithm: 'BPE',
    badgeColor: '#10b981',
    instant: true,
  },

  // Meta Llama
  {
    id: 'meta/llama-3',
    name: 'Llama 3 / 3.1 / 3.2 / 3.3',
    family: 'Meta Llama',
    backend: 'huggingface',
    source: 'Xenova/llama-3-tokenizer',
    models: 'Llama 3, 3.1, 3.2, 3.3 (8B–405B)',
    vocabSize: 128256,
    algorithm: 'BPE',
    badgeColor: '#3b82f6',
  },
  {
    id: 'meta/llama-2',
    name: 'Llama 2',
    family: 'Meta Llama',
    backend: 'huggingface',
    source: 'Xenova/llama-2-tokenizer',
    models: 'Llama 2 (7B, 13B, 70B), CodeLlama',
    vocabSize: 32000,
    algorithm: 'SentencePiece',
    badgeColor: '#3b82f6',
  },

  // Google
  {
    id: 'google/gemma',
    name: 'Gemma 1 / 2',
    family: 'Google',
    backend: 'huggingface',
    source: 'Xenova/gemma-tokenizer',
    models: 'Gemma 2B, 7B, Gemma 2 (9B, 27B)',
    vocabSize: 256000,
    algorithm: 'SentencePiece',
    badgeColor: '#f59e0b',
  },
  {
    id: 'google/t5-base',
    name: 'T5 / Flan-T5',
    family: 'Google',
    backend: 'huggingface',
    source: 'Xenova/t5-base',
    models: 'T5, Flan-T5 (Small–XXL)',
    vocabSize: 32100,
    algorithm: 'SentencePiece',
    badgeColor: '#f59e0b',
  },
  {
    id: 'google/bert-base-uncased',
    name: 'BERT Base (Uncased)',
    family: 'Google',
    backend: 'huggingface',
    source: 'Xenova/bert-base-uncased',
    models: 'BERT, DistilBERT (English)',
    vocabSize: 30522,
    algorithm: 'WordPiece',
    badgeColor: '#f59e0b',
  },
  {
    id: 'google/bert-multilingual',
    name: 'mBERT (104 Languages)',
    family: 'Google',
    backend: 'huggingface',
    source: 'Xenova/bert-base-multilingual-cased',
    models: 'Multilingual BERT (Cased)',
    vocabSize: 119547,
    algorithm: 'WordPiece',
    badgeColor: '#f59e0b',
  },

  // Qwen (Alibaba)
  {
    id: 'qwen/qwen2.5',
    name: 'Qwen 2.5',
    family: 'Qwen',
    backend: 'huggingface',
    source: 'Qwen/Qwen2.5-7B-Instruct',
    models: 'Qwen 2 / 2.5 (0.5B–72B, Coder, Math)',
    vocabSize: 151665,
    algorithm: 'BPE',
    badgeColor: '#8b5cf6',
  },
  {
    id: 'qwen/qwen3',
    name: 'Qwen 3',
    family: 'Qwen',
    backend: 'huggingface',
    source: 'Qwen/Qwen3-8B',
    models: 'Qwen 3 family (0.6B–235B)',
    vocabSize: 151669,
    algorithm: 'BPE',
    badgeColor: '#8b5cf6',
  },

  // DeepSeek
  {
    id: 'deepseek/v3',
    name: 'DeepSeek V3 / R1',
    family: 'DeepSeek',
    backend: 'huggingface',
    source: 'deepseek-ai/DeepSeek-V3',
    models: 'DeepSeek-V3, DeepSeek-R1',
    vocabSize: 128000,
    algorithm: 'BPE',
    badgeColor: '#06b6d4',
  },
  {
    id: 'deepseek/coder',
    name: 'DeepSeek Coder',
    family: 'DeepSeek',
    backend: 'huggingface',
    source: 'deepseek-ai/deepseek-coder-6.7b-instruct',
    models: 'DeepSeek Coder (1.3B–33B)',
    vocabSize: 32022,
    algorithm: 'BPE',
    badgeColor: '#06b6d4',
  },

  // Mistral
  {
    id: 'mistral/v3',
    name: 'Mistral v3 (Tekken / SPM)',
    family: 'Mistral',
    backend: 'huggingface',
    source: 'Xenova/mistral-tokenizer-v3',
    models: 'Mistral 7B v0.3, Mixtral 8x22B',
    vocabSize: 32768,
    algorithm: 'SentencePiece',
    badgeColor: '#f97316',
  },
  {
    id: 'mistral/v1',
    name: 'Mistral v1',
    family: 'Mistral',
    backend: 'huggingface',
    source: 'Xenova/mistral-tokenizer-v1',
    models: 'Mistral 7B v0.1, Mixtral 8x7B',
    vocabSize: 32000,
    algorithm: 'SentencePiece',
    badgeColor: '#f97316',
  },

  // Anthropic (Legacy open vocab)
  {
    id: 'anthropic/claude-legacy',
    name: 'Claude 1 / 2 (Legacy Open)',
    family: 'Anthropic',
    backend: 'huggingface',
    source: 'Xenova/claude-tokenizer',
    models: 'Claude 1, Claude 2, Claude Instant',
    vocabSize: 65000,
    algorithm: 'BPE',
    badgeColor: '#d97706',
  },

  // Microsoft
  {
    id: 'microsoft/phi-3',
    name: 'Phi-3',
    family: 'Microsoft',
    backend: 'huggingface',
    source: 'microsoft/Phi-3-mini-4k-instruct',
    models: 'Phi-3 Mini, Small, Medium',
    vocabSize: 32064,
    algorithm: 'SentencePiece',
    badgeColor: '#0ea5e9',
  },

  // Multilingual & Classic NLP
  {
    id: 'meta/xlm-roberta',
    name: 'XLM-RoBERTa (100 Languages)',
    family: 'Multilingual & Classic',
    backend: 'huggingface',
    source: 'Xenova/xlm-roberta-base',
    models: 'XLM-RoBERTa Base / Large',
    vocabSize: 250002,
    algorithm: 'SentencePiece',
    badgeColor: '#ec4899',
  },
  {
    id: 'meta/roberta',
    name: 'RoBERTa',
    family: 'Multilingual & Classic',
    backend: 'huggingface',
    source: 'Xenova/roberta-base',
    models: 'RoBERTa Base / Large',
    vocabSize: 50265,
    algorithm: 'BPE',
    badgeColor: '#ec4899',
  },
  {
    id: 'openai/gpt2-hf',
    name: 'GPT-2 (Hugging Face)',
    family: 'Multilingual & Classic',
    backend: 'huggingface',
    source: 'Xenova/gpt2',
    models: 'GPT-2 Small / Medium / Large / XL',
    vocabSize: 50257,
    algorithm: 'BPE',
    badgeColor: '#ec4899',
  },
  {
    id: 'bigcode/starcoder2',
    name: 'StarCoder 2',
    family: 'Code & Community',
    backend: 'huggingface',
    source: 'Xenova/starcoder2-tokenizer',
    models: 'StarCoder2 (3B, 7B, 15B)',
    vocabSize: 49152,
    algorithm: 'BPE',
    badgeColor: '#14b8a6',
  },
  {
    id: 'tii/falcon',
    name: 'Falcon',
    family: 'Code & Community',
    backend: 'huggingface',
    source: 'Xenova/falcon-tokenizer',
    models: 'Falcon 7B, 40B, 180B',
    vocabSize: 65024,
    algorithm: 'BPE',
    badgeColor: '#14b8a6',
  },
  {
    id: 'huggingface/smollm2',
    name: 'SmolLM2',
    family: 'Code & Community',
    backend: 'huggingface',
    source: 'HuggingFaceTB/SmolLM2-1.7B-Instruct',
    models: 'SmolLM2 (135M, 360M, 1.7B)',
    vocabSize: 49152,
    algorithm: 'BPE',
    badgeColor: '#14b8a6',
  },
];

export const DEFAULT_TOKENIZER_ID = 'openai/o200k_base';

export function getFamilies(entries: TokenizerEntry[]): string[] {
  const seen = new Set<string>();
  const families: string[] = [];
  for (const entry of entries) {
    if (!seen.has(entry.family)) {
      seen.add(entry.family);
      families.push(entry.family);
    }
  }
  return families;
}

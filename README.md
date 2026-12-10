# TokenJinn

**The secret decoder ring for LLM tokenizers.**

TokenJinn is a 100% client-side web app that converts human languages into LLM token IDs on the spot — and lets anyone with the right tokenizer model ID decipher them back.

## Features

- **25+ Built-in & On-Demand Tokenizers**:
  - **Instant / Offline (OpenAI `js-tiktoken`)**: `o200k_base` (GPT-4o / o1 / o3), `cl100k_base` (GPT-4 / 3.5), `p50k_base`, `p50k_edit`, and `r50k_base`.
  - **Hugging Face Hub (`@huggingface/transformers`)**: Meta Llama 3 & 2, Google Gemma, T5, BERT & mBERT, Qwen 2.5 & 3, DeepSeek V3/R1 & Coder, Mistral v3 & v1, Claude 1/2 legacy open vocab, Microsoft Phi-3, XLM-RoBERTa, RoBERTa, GPT-2, StarCoder 2, Falcon, and SmolLM2.
  - **Custom Hugging Face Loader**: Paste any public `owner/model-name` repo ID directly in the dropdown to load its tokenizer on the fly.
- **Shareable Mystery Links**: Copies a compact URL hash (`#m=...`) containing only the token IDs (never the tokenizer model ID) with an optional clue, so the recipient has to pick the right model to decipher it.
- **Live Token Breakdown & Wrong-Dial Feedback**: Color-coded token slices, multilingual sample presets, and graceful mismatch warnings when decoding with the wrong tokenizer.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```

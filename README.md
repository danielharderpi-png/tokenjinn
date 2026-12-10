<p align="center">
  <img src="./public/icons/icon-192.png" alt="TokenJinn Emblem" width="96" height="96" />
</p>

<h1 align="center">TokenJinn</h1>

<p align="center">
  <strong>The secret decoder ring for LLM tokenizers.</strong><br />
  <a href="https://helloterminalio.com/tokenjinn">Launch Live App → helloterminalio.com/tokenjinn</a>
</p>

<p align="center">
  <img src="./promo/og-banner.png" alt="TokenJinn — Secret Decoder Ring for LLM Tokenizers" width="840" />
</p>

TokenJinn is a 100% client-side web app that converts human languages into LLM token IDs on the spot — and lets anyone with the right tokenizer model ID decipher them back.

## Features

- **25+ Built-in & On-Demand Tokenizers**:
  - **Instant / Offline (OpenAI `js-tiktoken`)**: `o200k_base` (GPT-4o / o1 / o3), `cl100k_base` (GPT-4 / 3.5), `p50k_base`, `p50k_edit`, and `r50k_base`.
  - **Hugging Face Hub (`@huggingface/transformers`)**: Meta Llama 3 & 2, Google Gemma, T5, BERT & mBERT, Qwen 2.5 & 3, DeepSeek V3/R1 & Coder, Mistral v3 & v1, Claude 1/2 legacy open vocab, Microsoft Phi-3, XLM-RoBERTa, RoBERTa, GPT-2, StarCoder 2, Falcon, and SmolLM2.
  - **Custom Hugging Face Loader**: Paste any public `owner/model-name` repo ID directly in the dropdown to load its tokenizer on the fly.
- **Shareable Mystery Links**: Copies a compact URL hash (`#m=...`) containing only the token IDs (never the tokenizer model ID) with an optional clue, so the recipient has to pick the right model to decipher it.
- **Live Token Breakdown & Wrong-Dial Feedback**: Color-coded token slices, multilingual sample presets, and graceful mismatch warnings when decoding with the wrong tokenizer.

## Screenshots & Promo Demo

A reproducible 13-second H.264 walkthrough (`promo/tokenjinn_promo.mp4`) and high-DPI screenshots are included in [`promo/`](./promo/):

| Live Encoding & Token Slices | Wrong-Dial Scramble | Unlocked Secret |
| :---: | :---: | :---: |
| ![Encode View](./promo/encode-view.png) | ![Decode Mismatch](./promo/decode-mismatch.png) | ![Decode Reveal](./promo/decode-reveal.png) |

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```

To build for subpath hosting (such as `https://helloterminalio.com/tokenjinn`):

```bash
# PowerShell
$env:VITE_BASE="/tokenjinn/"; npm run build

# Bash / zsh
VITE_BASE=/tokenjinn/ npm run build
```

## Reproducible Promo Generator

Regenerate the OG social banner (`promo/og-banner.png`), high-DPI screenshots, and the looping H.264 demo video (`promo/tokenjinn_promo.mp4`) anytime via Playwright + FFmpeg:

```bash
npm run promo
```

Pass `--skip-build` to skip rebuilding `dist/` first:

```bash
npm run promo -- --skip-build
```

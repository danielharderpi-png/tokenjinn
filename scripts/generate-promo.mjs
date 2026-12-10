import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegPath from 'ffmpeg-static';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PROMO_DIR = path.join(ROOT, 'promo');
const TMP_VIDEO_DIR = path.join(PROMO_DIR, '.tmp-video');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
};

function ensureBuild() {
  if (process.argv.includes('--skip-build') && fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    console.log('[promo] Skipping build (--skip-build)');
    return;
  }
  console.log('[promo] Building production bundle...');
  const res =
    process.platform === 'win32'
      ? spawnSync('npm.cmd run build', { cwd: ROOT, stdio: 'inherit', shell: true })
      : spawnSync('npm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit' });
  if (res.error || res.status !== 0) {
    throw new Error(`Failed to build TokenJinn before generating promo assets: ${res.error?.message || `exit ${res.status}`}`);
  }
}

function startStaticServer(dir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      let filePath = path.join(dir, reqPath === '/' ? 'index.html' : reqPath);
      if (!filePath.startsWith(dir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        filePath = path.join(dir, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}/` });
    });
  });
}

async function launchBrowser() {
  const attempts = [
    () => chromium.launch({ headless: true }),
    () => chromium.launch({ headless: true, channel: 'msedge' }),
    () => chromium.launch({ headless: true, channel: 'chrome' }),
  ];
  let lastErr;
  for (const attempt of attempts) {
    try {
      return await attempt();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function renderOgBanner(browser) {
  const iconB64 = fs
    .readFileSync(path.join(ROOT, 'public', 'icons', 'icon-512.png'))
    .toString('base64');

  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
  });

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    background: #FFFBF5;
    color: #1E1B4B;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
  }
  .bg-blobs {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 12% 18%, rgba(255, 183, 3, 0.28) 0, transparent 32%),
      radial-gradient(circle at 88% 15%, rgba(124, 58, 237, 0.22) 0, transparent 34%),
      radial-gradient(circle at 85% 88%, rgba(6, 214, 160, 0.26) 0, transparent 34%),
      radial-gradient(circle at 14% 86%, rgba(255, 90, 95, 0.18) 0, transparent 30%);
  }
  .card {
    position: relative;
    z-index: 2;
    width: 1090px;
    height: 520px;
    background: #FFFFFF;
    border: 4px solid #1E1B4B;
    border-radius: 28px;
    box-shadow: 10px 10px 0 #1E1B4B;
    padding: 44px 52px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 24px;
  }
  .brand img {
    width: 112px;
    height: 112px;
    border-radius: 24px;
    border: 4px solid #1E1B4B;
    box-shadow: 5px 5px 0 #1E1B4B;
  }
  .title {
    font-family: 'Fredoka', sans-serif;
    font-size: 68px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .title span { color: #7C3AED; }
  .subtitle {
    margin-top: 10px;
    font-size: 24px;
    font-weight: 600;
    color: #524D78;
  }
  .pill {
    font-family: 'JetBrains Mono', monospace;
    font-size: 15px;
    font-weight: 700;
    background: #FFB703;
    border: 3px solid #1E1B4B;
    border-radius: 999px;
    padding: 10px 18px;
    box-shadow: 3px 3px 0 #1E1B4B;
    white-space: nowrap;
  }
  .chips-wrap {
    background: #FFF4E4;
    border: 3px solid #1E1B4B;
    border-radius: 18px;
    padding: 22px 24px;
    display: flex;
    flex-wrap: wrap;
    gap: 11px;
    align-items: center;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 2.5px solid #1E1B4B;
    border-radius: 10px;
    padding: 7px 13px;
    font-weight: 700;
    font-size: 20px;
    box-shadow: 2.5px 2.5px 0 #1E1B4B;
  }
  .chip-id {
    font-family: 'JetBrains Mono', monospace;
    font-size: 14px;
    font-weight: 700;
    background: rgba(255, 255, 255, 0.78);
    border: 1.5px solid #1E1B4B;
    border-radius: 6px;
    padding: 2px 7px;
  }
  .bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
  }
  .tags {
    display: flex;
    gap: 10px;
    flex-shrink: 0;
  }
  .tag {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13.5px;
    font-weight: 700;
    background: #FFFFFF;
    border: 2.5px solid #1E1B4B;
    border-radius: 10px;
    padding: 7px 13px;
    box-shadow: 2.5px 2.5px 0 #1E1B4B;
    white-space: nowrap;
  }
  .tag.mint { background: #CAFFBF; }
  .tag.violet { background: #BDB2FF; }
  .tag.sky { background: #A0C4FF; }
  .url {
    font-family: 'JetBrains Mono', monospace;
    font-size: 16px;
    font-weight: 700;
    color: #524D78;
    white-space: nowrap;
  }
</style>
</head>
<body>
  <div class="bg-blobs"></div>
  <div class="card">
    <div class="top">
      <div class="brand">
        <img src="data:image/png;base64,${iconB64}" alt="TokenJinn" />
        <div>
          <div class="title">Token<span>Jinn</span></div>
          <div class="subtitle">The secret decoder ring for LLM tokenizers</div>
        </div>
      </div>
      <div class="pill">25+ TOKENIZERS · 100% LOCAL</div>
    </div>

    <div class="chips-wrap">
      <span class="chip" style="background:#FFE066">Meet <span class="chip-id">60582</span></span>
      <span class="chip" style="background:#FFADAD">·me <span class="chip-id">668</span></span>
      <span class="chip" style="background:#A0C4FF">·at <span class="chip-id">540</span></span>
      <span class="chip" style="background:#CAFFBF">·midnight <span class="chip-id">45773</span></span>
      <span class="chip" style="background:#BDB2FF">·by <span class="chip-id">656</span></span>
      <span class="chip" style="background:#FFD6A5">·the <span class="chip-id">290</span></span>
      <span class="chip" style="background:#9BF6FF">·neon <span class="chip-id">47989</span></span>
      <span class="chip" style="background:#FFC6FF">·arcade <span class="chip-id">51295</span></span>
      <span class="chip" style="background:#FFE066">! <span class="chip-id">0</span></span>
    </div>

    <div class="bottom">
      <div class="tags">
        <span class="tag mint">Offline tiktoken</span>
        <span class="tag violet">Hugging Face Hub</span>
        <span class="tag sky">Mystery #m= Links</span>
      </div>
      <div class="url">helloterminalio.com/tokenjinn</div>
    </div>
  </div>
</body>
</html>`;

  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(PROMO_DIR, 'og-banner.png') });
  await page.close();
  console.log('[promo] Saved promo/og-banner.png (1200x630 @2x)');
}

async function captureScreenshots(browser, url) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.token-chip');
  await page.waitForTimeout(500);

  // 1. Encode view
  await page.screenshot({ path: path.join(PROMO_DIR, 'encode-view.png') });
  console.log('[promo] Saved promo/encode-view.png');

  // 2. Add clue & click Test Wrong Dial -> Decode mismatch
  await page.fill('.mystery-hint-input', 'OpenAI flagship (GPT-4o / o1)');
  await page.click('button:has-text("Test Wrong Dial")');
  await page.waitForSelector('.decoded-text');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(PROMO_DIR, 'decode-mismatch.png') });
  console.log('[promo] Saved promo/decode-mismatch.png');

  // 3. Dial back to o200k_base -> Decode reveal
  await page.click('.picker-trigger');
  await page.waitForSelector('.picker-dropdown');
  await page.click('.picker-option:has-text("o200k_base")');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(PROMO_DIR, 'decode-reveal.png') });
  console.log('[promo] Saved promo/decode-reveal.png');

  await context.close();
}

async function recordPromoVideo(browser, url) {
  fs.rmSync(TMP_VIDEO_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_VIDEO_DIR, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: TMP_VIDEO_DIR,
      size: { width: 1280, height: 720 },
    },
  });

  const recordStartMs = Date.now();
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.token-chip');
  // Wait for fonts & emblem image to finish loading
  await page.evaluate(() => document.fonts.ready);

  // Inject cinematic promo helpers (camera zoom, smooth cursor, step caption pill)
  // and slightly compact vertical rhythm so the full app fits cleanly in 1280x720 with zero scroll-jumps.
  await page.addStyleTag({
    content: `
      html, body {
        overflow: hidden !important;
        width: 1280px !important;
        height: 720px !important;
      }
      .portfolio-bar {
        display: none !important;
      }
      .page-shell {
        padding: 16px 24px 16px !important;
        max-width: 1180px !important;
        transform-origin: 0 0;
        will-change: transform;
      }
      .hero-header {
        margin-bottom: 12px !important;
      }
      .main-card {
        padding: 16px 20px !important;
      }
      .dial-section {
        margin-bottom: 12px !important;
        padding-bottom: 12px !important;
      }
      .text-box {
        min-height: 92px !important;
        max-height: 108px !important;
      }
      .token-output-box, .decoded-output-box {
        min-height: 92px !important;
      }
      .page-footer {
        display: none !important;
      }

      /* Smooth promo cursor + click ripple */
      #promo-cursor {
        position: fixed;
        top: 0;
        left: 0;
        width: 24px;
        height: 24px;
        pointer-events: none;
        z-index: 99999;
        opacity: 0;
        transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
        filter: drop-shadow(2px 3px 0 rgba(30, 27, 75, 0.35));
      }
      .promo-ripple {
        position: fixed;
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 3px solid #FF5A5F;
        background: rgba(255, 90, 95, 0.2);
        pointer-events: none;
        z-index: 99998;
        transform: translate(-50%, -50%) scale(0.3);
        opacity: 1;
        animation: promoRipple 0.5s ease-out forwards;
      }
      @keyframes promoRipple {
        to {
          transform: translate(-50%, -50%) scale(1.65);
          opacity: 0;
        }
      }

      /* Unobtrusive neo-brutalist step caption pill */
      #promo-caption {
        position: fixed;
        bottom: 18px;
        left: 50%;
        transform: translateX(-50%) translateY(16px);
        z-index: 99990;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 9px 18px;
        background: #1E1B4B;
        color: #FFFBF5;
        border: 2.5px solid #1E1B4B;
        border-radius: 999px;
        box-shadow: 4px 4px 0 rgba(30, 27, 75, 0.28);
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.01em;
        opacity: 0;
        transition: opacity 0.32s ease, transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
        pointer-events: none;
        white-space: nowrap;
      }
      #promo-caption.is-visible {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      #promo-caption .cap-step {
        font-family: 'JetBrains Mono', monospace;
        font-size: 12px;
        font-weight: 700;
        padding: 3px 9px;
        border-radius: 999px;
        color: #1E1B4B;
        background: #FFB703;
      }
      #promo-caption[data-tone="mint"] .cap-step { background: #06D6A0; }
      #promo-caption[data-tone="coral"] .cap-step { background: #FF5A5F; color: #FFFBF5; }
      #promo-caption[data-tone="violet"] .cap-step { background: #BDB2FF; }
    `,
  });

  // Mount cursor, caption, and immediately set initial zoomed-in camera on .brand-lockup
  await page.evaluate(() => {
    const cursor = document.createElement('div');
    cursor.id = 'promo-cursor';
    cursor.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M4 2.5L19.5 11.2L12.3 13.1L9.5 20L4 2.5Z" fill="#FFB703" stroke="#1E1B4B" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`;
    document.body.appendChild(cursor);

    const caption = document.createElement('div');
    caption.id = 'promo-caption';
    caption.innerHTML = '<span class="cap-step"></span><span class="cap-text"></span>';
    document.body.appendChild(caption);

    const shell = document.querySelector('.page-shell');
    const brand = document.querySelector('.brand-lockup');
    if (shell && brand) {
      const rect = brand.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const scale = 2.0;
      const tx = 640 - cx * scale;
      const ty = 360 - cy * scale;
      shell.style.transition = 'none';
      shell.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    }
  });

  // Wait 2 animation frames so the zoomed-in banner is painted cleanly before we mark trimStart
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForTimeout(180);
  const trimStartSec = Math.max(0, (Date.now() - recordStartMs) / 1000);

  const showCaption = async (step, text, tone = 'gold') => {
    await page.evaluate(
      ({ step, text, tone }) => {
        const el = document.getElementById('promo-caption');
        if (!el) return;
        el.setAttribute('data-tone', tone);
        el.querySelector('.cap-step').textContent = step;
        el.querySelector('.cap-text').textContent = text;
        el.classList.add('is-visible');
      },
      { step, text, tone }
    );
  };

  const moveCursorTo = async (selector, clickAfter = false) => {
    const loc = page.locator(selector).first();
    const box = await loc.boundingBox();
    if (!box) return;
    const x = box.x + box.width * 0.5;
    const y = box.y + box.height * 0.5;
    await page.evaluate(
      ({ x, y }) => {
        const c = document.getElementById('promo-cursor');
        if (!c) return;
        c.style.opacity = '1';
        c.style.transform = `translate(${x - 4}px, ${y - 3}px)`;
      },
      { x, y }
    );
    await page.waitForTimeout(580);
    if (clickAfter) {
      await page.evaluate(
        ({ x, y }) => {
          const r = document.createElement('div');
          r.className = 'promo-ripple';
          r.style.left = `${x}px`;
          r.style.top = `${y}px`;
          document.body.appendChild(r);
          setTimeout(() => r.remove(), 550);
        },
        { x, y }
      );
      await loc.click();
      await page.waitForTimeout(220);
    }
  };

  // --- BEAT 0: Hold zoomed-in on TokenJinn banner (clean thumbnail!) then smoothly zoom out ---
  await page.waitForTimeout(1150);
  await page.evaluate(() => {
    const shell = document.querySelector('.page-shell');
    if (shell) {
      shell.style.transition = 'transform 1.15s cubic-bezier(0.22, 1, 0.36, 1)';
      shell.style.transform = 'translate(0px, 0px) scale(1)';
    }
  });
  await page.waitForTimeout(1300);

  // --- BEAT 1: Type a secret message -> live pastel token slices & token IDs ---
  await showCaption('STEP 1', 'Type any message → instant LLM token IDs', 'gold');
  await moveCursorTo('#plain-input', true);
  const input = page.locator('#plain-input');
  await input.fill('');
  await page.waitForTimeout(220);
  await input.type('Meet me at midnight by the neon arcade! 🧞✨', { delay: 42 });
  await page.waitForTimeout(1050);

  // --- BEAT 2: Add a clue & copy Shareable Mystery Link ---
  await showCaption('STEP 2', 'Share a mystery link — hides the tokenizer model!', 'violet');
  await moveCursorTo('.mystery-hint-input', true);
  await page.locator('.mystery-hint-input').type('GPT-4o flagship dial', { delay: 40 });
  await page.waitForTimeout(350);
  await moveCursorTo('.btn-mystery', true);
  await page.waitForTimeout(950);

  // --- BEAT 3: Test Wrong Dial -> show garbled mismatch ---
  await showCaption('STEP 3', 'Wrong tokenizer dial = scrambled gibberish', 'coral');
  await moveCursorTo('button:has-text("Test Wrong Dial")', true);
  await page.waitForSelector('.decoded-text');
  await page.waitForTimeout(2100);

  // --- BEAT 4: Spin to the right dial (o200k_base) -> unlock the secret! ---
  await showCaption('STEP 4', 'Pick the right tokenizer → secret unlocked!', 'mint');
  await moveCursorTo('.picker-trigger', true);
  await page.waitForSelector('.picker-dropdown');
  await page.waitForTimeout(450);
  await moveCursorTo('.picker-option:has-text("o200k_base")', true);
  // Hide cursor cleanly for final hero hold
  await page.evaluate(() => {
    const c = document.getElementById('promo-cursor');
    if (c) c.style.opacity = '0';
  });
  await page.waitForTimeout(2400);

  const video = page.video();
  await context.close();
  const webmPath = await video.path();

  const mp4Path = path.join(PROMO_DIR, 'tokenjinn_promo.mp4');
  console.log(
    `[promo] Transcoding WebM -> H.264 MP4 via ffmpeg-static (trimming first ${trimStartSec.toFixed(2)}s)...`
  );
  const ff = spawnSync(
    ffmpegPath,
    [
      '-y',
      '-ss',
      trimStartSec.toFixed(2),
      '-i',
      webmPath,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-profile:v',
      'main',
      '-crf',
      '20',
      '-preset',
      'medium',
      '-movflags',
      '+faststart',
      '-an',
      '-vf',
      'fps=30,scale=1280:720:flags=lanczos',
      mp4Path,
    ],
    { stdio: 'inherit' }
  );

  fs.rmSync(TMP_VIDEO_DIR, { recursive: true, force: true });

  if (ff.status !== 0) {
    throw new Error('ffmpeg transcoding failed.');
  }
  console.log('[promo] Saved promo/tokenjinn_promo.mp4');
}

async function main() {
  fs.mkdirSync(PROMO_DIR, { recursive: true });
  ensureBuild();
  const { server, url } = await startStaticServer(DIST_DIR);
  console.log(`[promo] Serving dist/ at ${url}`);

  const videoOnly = process.argv.includes('--video-only');
  let browser;
  try {
    browser = await launchBrowser();
    if (!videoOnly) {
      await renderOgBanner(browser);
      await captureScreenshots(browser, url);
    }
    await recordPromoVideo(browser, url);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
  console.log('[promo] All promo assets generated in promo/');
}

main().catch((err) => {
  console.error('[promo] Error:', err);
  process.exit(1);
});

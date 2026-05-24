// record-cta-overlay.js — Transparent MOV export for CTA overlay
// Usage: xvfb-run -a node record-cta-overlay.js
// Output: limacell-cta-overlay.mov (ProRes 4444 with alpha)

const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const { spawnSync } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 7790;
const PROJECT_DIR = path.join(__dirname, 'project');
const FRAMES_DIR = path.join(__dirname, 'frames-cta');
const OUTPUT_MOV = path.join(__dirname, 'limacell-cta-overlay.mov');
const FFMPEG = path.join(__dirname, 'node_modules/ffmpeg-static/ffmpeg');

const FPS = 30;
const DURATION = 16.5;
const TOTAL_FRAMES = Math.round(FPS * DURATION); // 495

// ── HTTP server ──────────────────────────────────────────────────────────────
function startServer() {
  const mimeTypes = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' };
  const server = http.createServer((req, res) => {
    const filePath = path.join(PROJECT_DIR, decodeURIComponent(req.url.split('?')[0]));
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
    const stat = fs.statSync(filePath);
    const mime = mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime, 'Content-Length': stat.size });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise(r => server.listen(PORT, () => { console.log(`🌐  Server: http://localhost:${PORT}`); r(server); }));
}

// ── Main ─────────────────────────────────────────────────────────────────────
(async () => {
  try { fs.unlinkSync(OUTPUT_MOV); } catch {}
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });

  const server = await startServer();

  console.log('🚀  Launching browser…');
  const browser = await chromium.launch({
    executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security'],
  });

  const context = await browser.newContext({ viewport: { width: 450, height: 800 } });
  const page = await context.newPage();
  page.on('console', msg => { if (msg.type() === 'error') console.warn('  ⚠', msg.text().slice(0, 120)); });

  console.log('📄  Loading record-cta-overlay.html…');
  await page.goto(`http://localhost:${PORT}/record-cta-overlay.html`, { waitUntil: 'load', timeout: 30000 });

  console.log('⏳  Waiting for React…');
  await page.waitForFunction(() => window.animReady === true, { timeout: 20000 });
  await page.waitForTimeout(500);
  console.log('✓  Ready');

  // ── Capture frames with alpha ────────────────────────────────────────────
  console.log(`📸  Capturing ${TOTAL_FRAMES} frames at ${FPS}fps (transparent PNGs)…`);
  const t0 = Date.now();

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const t = f / FPS;

    await page.evaluate((time) => {
      if (window.setAnimTime) window.setAnimTime(time);
    }, t);

    // Double rAF to ensure React has flushed
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

    const framePath = path.join(FRAMES_DIR, `f${f.toString().padStart(6, '0')}.png`);
    // omitBackground: true → RGBA PNG with transparency
    await page.screenshot({ path: framePath, omitBackground: true });

    if (f % 30 === 0) {
      const elapsed = ((Date.now() - t0) / 1000).toFixed(0);
      const eta = f > 0 ? Math.round((Date.now() - t0) / f * (TOTAL_FRAMES - f) / 1000) : '?';
      process.stdout.write(`\r  Frame ${f}/${TOTAL_FRAMES} (t=${t.toFixed(1)}s) — ${elapsed}s elapsed, ~${eta}s remaining  `);
    }
  }
  console.log(`\n✓  ${TOTAL_FRAMES} frames captured in ${((Date.now() - t0)/1000).toFixed(1)}s`);

  await browser.close();
  server.close();

  // ── Encode: ProRes 4444 with alpha channel ───────────────────────────────
  console.log('\n🎬  Encoding ProRes 4444 MOV with alpha…');

  let result = spawnSync(FFMPEG, [
    '-y',
    '-framerate', String(FPS),
    '-i', path.join(FRAMES_DIR, 'f%06d.png'),
    '-c:v', 'prores_ks',
    '-profile:v', '4444',      // ProRes 4444 — supports alpha
    '-pix_fmt', 'yuva444p10le', // YUVA with alpha, 10-bit
    '-alpha_bits', '16',
    '-vendor', 'apl0',
    '-movflags', '+faststart',
    '-t', String(DURATION),
    OUTPUT_MOV,
  ], { stdio: 'inherit' });

  if (result.status !== 0) {
    // Fallback: QuickTime Animation (lossless ARGB, universally supported)
    console.warn('⚠  ProRes failed — trying QuickTime Animation (qtrle)…');
    result = spawnSync(FFMPEG, [
      '-y',
      '-framerate', String(FPS),
      '-i', path.join(FRAMES_DIR, 'f%06d.png'),
      '-c:v', 'qtrle',
      '-pix_fmt', 'argb',
      '-t', String(DURATION),
      OUTPUT_MOV,
    ], { stdio: 'inherit' });

    if (result.status !== 0) {
      console.error('❌  Encoding failed');
      process.exit(1);
    }
    console.log('✓  Encoded with QuickTime Animation (qtrle, lossless ARGB)');
  } else {
    console.log('✓  Encoded with ProRes 4444');
  }

  // Cleanup frames
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });

  const sizeMB = (fs.statSync(OUTPUT_MOV).size / 1024 / 1024).toFixed(1);
  console.log(`\n✅  Done: ${OUTPUT_MOV} (${sizeMB} MB)`);
  console.log('   Alpha channel: YES — overlay this on any background in Premiere/After Effects/DaVinci');
})();

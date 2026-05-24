// record-features.js — Frame-by-frame capture for Limacell features animation
// Usage: xvfb-run -a node record-features.js
// Output: limacell-features.mp4

const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const { spawnSync } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 7789;
const PROJECT_DIR = path.join(__dirname, 'project');
const FRAMES_DIR = path.join(__dirname, 'frames-features');
const OUTPUT_MP4 = path.join(__dirname, 'limacell-features.mp4');
const FFMPEG = path.join(__dirname, 'node_modules/ffmpeg-static/ffmpeg');

const FPS = 30;
const DURATION = 16.5;
const TOTAL_FRAMES = Math.round(FPS * DURATION); // 495

// ── HTTP server ──────────────────────────────────────────────────────────────
function startServer() {
  const mimeTypes = { '.html': 'text/html', '.js': 'application/javascript', '.mp4': 'video/mp4', '.css': 'text/css' };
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
  // Prep directories
  try { fs.unlinkSync(OUTPUT_MP4); } catch {}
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
  page.on('console', msg => { if (msg.type() === 'error') console.warn('  ⚠', msg.text().slice(0, 100)); });

  console.log('📄  Loading overlay page…');
  await page.goto(`http://localhost:${PORT}/record-features.html`, { waitUntil: 'load', timeout: 30000 });

  // Wait for Babel to compile + React to mount
  console.log('⏳  Waiting for React (Babel compiles ~3s)…');
  await page.waitForFunction(() => window.animReady === true, { timeout: 20000 });
  await page.waitForTimeout(500); // settle
  console.log('✓  Ready');

  // ── Capture frames ──────────────────────────────────────────────────────
  console.log(`📸  Capturing ${TOTAL_FRAMES} frames at ${FPS}fps…`);
  const t0 = Date.now();

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const t = f / FPS;

    await page.evaluate((time) => {
      if (window.setAnimTime) window.setAnimTime(time);
    }, t);

    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

    const framePath = path.join(FRAMES_DIR, `f${f.toString().padStart(6, '0')}.png`);
    await page.screenshot({ path: framePath, omitBackground: false });

    if (f % 30 === 0) {
      const elapsed = ((Date.now() - t0) / 1000).toFixed(0);
      const eta = f > 0 ? Math.round((Date.now() - t0) / f * (TOTAL_FRAMES - f) / 1000) : '?';
      process.stdout.write(`\r  Frame ${f}/${TOTAL_FRAMES} (t=${t.toFixed(1)}s) — ${elapsed}s elapsed, ~${eta}s remaining  `);
    }
  }
  console.log(`\n✓  ${TOTAL_FRAMES} frames captured in ${((Date.now() - t0)/1000).toFixed(1)}s`);

  await browser.close();
  server.close();

  // ── Assemble frames into MP4 ──────────────────────────────────────────────
  console.log('\n🎬  Encoding MP4…');

  const result = spawnSync(FFMPEG, [
    '-y',
    '-framerate', String(FPS),
    '-i', path.join(FRAMES_DIR, 'f%06d.png'),
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    '-t', String(DURATION),
    OUTPUT_MP4,
  ], { stdio: 'inherit' });

  if (result.status !== 0) {
    console.error('❌  Encoding failed');
    process.exit(1);
  }

  // Cleanup
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });

  const mp4Size = (fs.statSync(OUTPUT_MP4).size / 1024 / 1024).toFixed(1);
  console.log(`\n✅  Done: ${OUTPUT_MP4} (${mp4Size} MB)`);
})();

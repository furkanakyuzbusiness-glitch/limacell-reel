// record.js — Frame-by-frame overlay capture + ffmpeg composite
// Usage: xvfb-run -a node record.js
// Output: limacell-reel.mp4

const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const { spawnSync } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 7788;
const PROJECT_DIR = path.join(__dirname, 'project');
const FRAMES_DIR = path.join(__dirname, 'frames');
const OVERLAY_MP4 = path.join(__dirname, 'overlay.mp4');
const OUTPUT_MP4 = path.join(__dirname, 'limacell-reel.mp4');
const BG_VIDEO = path.join(PROJECT_DIR, 'assets/limacell.mp4');
const FFMPEG = path.join(__dirname, 'node_modules/ffmpeg-static/ffmpeg');

const FPS = 30;
const DURATION = 12;  // seconds
const TOTAL_FRAMES = FPS * DURATION; // 360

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
  [OUTPUT_MP4, OVERLAY_MP4].forEach(f => { try { fs.unlinkSync(f); } catch {} });
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });

  const server = await startServer();

  console.log('🚀  Launching browser…');
  const browser = await chromium.launch({
    executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security'],
  });

  const context = await browser.newContext({ viewport: { width: 1080, height: 1920 } });
  const page = await context.newPage();
  page.on('console', msg => { if (msg.type() === 'error') console.warn('  ⚠', msg.text().slice(0, 100)); });

  console.log('📄  Loading overlay page…');
  await page.goto(`http://localhost:${PORT}/record-stage.html`, { waitUntil: 'load', timeout: 30000 });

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

    // Drive the React animation time
    await page.evaluate((time) => {
      if (window.setAnimTime) window.setAnimTime(time);
    }, t);

    // Wait for React to flush and browser to paint
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

    // Capture with transparent background
    const framePath = path.join(FRAMES_DIR, `f${f.toString().padStart(6, '0')}.png`);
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

  // ── Composite PNG frames directly with background video ──────────────────
  // Using PNG inputs means ffmpeg sees the alpha channel and composites correctly.
  console.log('\n🎬  Compositing frames with background video…');

  const bgProbe = spawnSync(FFMPEG, ['-i', BG_VIDEO], { stdio: ['ignore', 'pipe', 'pipe'] });
  const bgInfo = (bgProbe.stderr || '').toString();
  console.log('  BG:', bgInfo.match(/Duration: [\d:\.]+/)?.[0] || 'unknown',
    bgInfo.match(/\d+x\d+/)?.[0] || '');

  // Composite: background video + transparent PNG sequence → final MP4
  // The overlay filter in ffmpeg handles PNG alpha natively.
  let result = spawnSync(FFMPEG, [
    '-y',
    '-i', BG_VIDEO,                              // input 0: background video (with audio)
    '-framerate', String(FPS),
    '-i', path.join(FRAMES_DIR, 'f%06d.png'),   // input 1: PNG frames with alpha
    '-filter_complex',
    // Scale BG to 1080x1920, crop to exact fit
    '[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920[bg];' +
    // Scale PNGs to 1080x1920 (they already are, but just in case)
    '[1:v]scale=1080:1920[ov];' +
    // Overlay: alpha from PNG is respected automatically
    '[bg][ov]overlay=0:0:eof_action=repeat[out]',
    '-map', '[out]',
    '-map', '0:a?',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '18',
    '-c:a', 'aac', '-b:a', '192k',
    '-movflags', '+faststart',
    '-t', String(DURATION),
    OUTPUT_MP4,
  ], { stdio: 'inherit' });

  if (result.status !== 0) {
    // Fallback: assemble overlay-only (no background video)
    console.warn('⚠  Composite failed — building overlay-only MP4…');
    result = spawnSync(FFMPEG, [
      '-y', '-framerate', String(FPS),
      '-i', path.join(FRAMES_DIR, 'f%06d.png'),
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart', OUTPUT_MP4,
    ], { stdio: 'inherit' });
    if (result.status !== 0) { console.error('❌  Failed'); process.exit(1); }
  }

  // Cleanup
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  try { fs.unlinkSync(OVERLAY_MP4); } catch {}

  const mp4Size = (fs.statSync(OUTPUT_MP4).size / 1024 / 1024).toFixed(1);
  console.log(`\n✅  Done: ${OUTPUT_MP4} (${mp4Size} MB)`);
})();

/**
 * Renders hero-animation.html to the hero background video files in public/videos/.
 * No AI involved: each frame is drawn by the page's canvas code (window.draw(t)) and encoded
 * with ffmpeg.
 *
 * Needs (kept out of the website's package.json on purpose):
 *   npm i --no-save playwright-core ffmpeg-static     (or point NODE_PATH at a folder that has them)
 *   Google Chrome installed (CHROME env var overrides the path)
 * Run from the project root:  node tools/hero-video/render.cjs
 */
const path = require('node:path')
const fs = require('node:fs')
const { spawn } = require('node:child_process')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright-core')
const ffmpeg = require('ffmpeg-static')

const FPS = 30
const OUT = path.resolve('public/videos')
const PAGE = pathToFileURL(path.join(__dirname, 'hero-animation.html')).href + '?render'
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'

// frames -> 1080p VP9 WebM (small, used first by browsers that support it)
function encoder() {
  const args = [
    '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '38', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2',
    '-pix_fmt', 'yuv420p', '-an', path.join(OUT, 'hero-systems-1080.webm'),
  ]
  return spawn(ffmpeg, args, { stdio: ['pipe', 'inherit', 'inherit'] })
}

// WebM -> H.264 MP4s for Safari (1080p) and phones (720p). Encoding from the WebM rather than the
// raw frames keeps the file about 4x smaller with no visible difference on this dark footage.
function mp4(scale, crf, file) {
  const args = [
    '-y', '-loglevel', 'error', '-i', path.join(OUT, 'hero-systems-1080.webm'),
    ...(scale ? ['-vf', `scale=${scale}:flags=lanczos`] : []),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-g', String(FPS * 2), '-movflags', '+faststart', '-an', path.join(OUT, file),
  ]
  return new Promise((resolve, reject) =>
    spawn(ffmpeg, args, { stdio: 'inherit' }).on('close', (code) => (code ? reject(new Error(`ffmpeg ${code}`)) : resolve())),
  )
}

;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch({ executablePath: CHROME })
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  await page.goto(PAGE)
  const loop = await page.evaluate(() => window.LOOP)
  const frames = loop * FPS

  const frame = (t, quality) =>
    page.evaluate(
      ([t, q]) => {
        window.draw(t)
        return document.getElementById('c').toDataURL('image/jpeg', q).split(',')[1]
      },
      [t, quality],
    )

  // still image for slow connections and for visitors who turn off motion
  fs.writeFileSync(path.join(OUT, 'hero-systems-poster.jpg'), Buffer.from(await frame(0, 0.82), 'base64'))

  const ff = encoder()
  const done = new Promise((resolve, reject) => ff.on('close', (code) => (code ? reject(new Error(`ffmpeg ${code}`)) : resolve())))
  for (let i = 0; i < frames; i++) {
    const ok = ff.stdin.write(Buffer.from(await frame(i / FPS, 0.95), 'base64'))
    if (!ok) await new Promise((r) => ff.stdin.once('drain', r))
    if (i % 60 === 0) console.log(`frame ${i}/${frames}`)
  }
  ff.stdin.end()
  await done
  await browser.close()
  await mp4(null, 28, 'hero-systems-1080.mp4')
  await mp4('1280:720', 27, 'hero-systems-720.mp4')

  for (const f of ['hero-systems-1080.mp4', 'hero-systems-1080.webm', 'hero-systems-720.mp4', 'hero-systems-poster.jpg'])
    console.log(f.padEnd(26), (fs.statSync(path.join(OUT, f)).size / 1024 / 1024).toFixed(2), 'MB')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})

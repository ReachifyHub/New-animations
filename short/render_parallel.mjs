import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const OUTDIR = path.resolve('frames');
const TOTAL = 1719;
const WORKERS = 3;
const CHUNK = 50;

fs.mkdirSync(OUTDIR, { recursive: true });

// Build list of missing frames in chunks so RESUME skips completed work cleanly
const missing = [];
for (let f = 0; f < TOTAL; f++) {
  const fp = path.join(OUTDIR, `f${String(f).padStart(4, '0')}.jpg`);
  if (!fs.existsSync(fp)) missing.push(f);
}

if (missing.length === 0) {
  console.log('All 1719 frames already present.');
  process.exit(0);
}

// Group missing frames into contiguous ranges capped at CHUNK
const chunks = [];
let start = missing[0], prev = missing[0];
for (let i = 1; i < missing.length; i++) {
  const f = missing[i];
  if (f === prev + 1 && (f - start + 1) <= CHUNK) {
    prev = f;
  } else {
    chunks.push(`${start}-${prev}`);
    start = prev = f;
  }
}
chunks.push(`${start}-${prev}`);

console.log(`Rendering ${missing.length} remaining frames across ${chunks.length} chunks with ${WORKERS} low-priority workers...`);

let idx = 0;
let active = 0;
let failed = 0;

function launchNext(workerId) {
  if (idx >= chunks.length) {
    if (active === 0) {
      const doneCount = fs.readdirSync(OUTDIR).filter((n) => n.endsWith('.jpg')).length;
      console.log(`Render complete: ${doneCount}/${TOTAL} frames. Failed chunks: ${failed}`);
      process.exit(failed > 0 ? 1 : 0);
    }
    return;
  }
  const spec = chunks[idx++];
  active++;
  const proc = spawn('nice', ['-n', '15', 'node', 'render.mjs', 'frames', spec, '1', '0.94'], {
    env: { ...process.env, RESUME: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  proc.stdout.on('data', (d) => { out += d.toString(); });
  proc.stderr.on('data', (d) => { out += d.toString(); });
  proc.on('close', (code) => {
    active--;
    const count = fs.readdirSync(OUTDIR).filter((n) => n.endsWith('.jpg')).length;
    console.log(`[w${workerId}] chunk ${spec} exit=${code} (${count}/${TOTAL}) ${out.trim().split('\n').pop() || ''}`);
    if (code !== 0) failed++;
    launchNext(workerId);
  });
}

for (let w = 0; w < Math.min(WORKERS, chunks.length); w++) {
  setTimeout(() => launchNext(w), w * 1500);
}

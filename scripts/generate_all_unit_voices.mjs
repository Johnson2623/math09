#!/usr/bin/env node
/**
 * Batch-generate studio-grade Google Gemini 3.8 Flash TTS (Aoede, zh-TW) MP3 narration
 * with EBU R128 (-16 LUFS) loudness normalization for:
 *   1. All 36 Junior High Math Animation Lab units x 3 steps = 108 clips -> audio/jh_units/u{id}_s{0..2}.mp3
 *   2. All 72 Elementary Prior-Knowledge Math units = 72 clips -> audio/elem_units/e{0..71}.mp3
 *
 * Usage:
 *   GEMINI_API_KEY="your-key" node scripts/generate_all_unit_voices.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const JH_OUT_DIR = path.join(ROOT, 'audio', 'jh_units');
const ELEM_OUT_DIR = path.join(ROOT, 'audio', 'elem_units');

const API_KEY = process.env.GEMINI_TTS_API_KEY || process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.error('Error: Missing GEMINI_TTS_API_KEY or GEMINI_API_KEY environment variable.');
  process.exit(1);
}

const MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
const VOICE = process.env.GEMINI_TTS_VOICE || 'Aoede';
const LANG = 'zh-TW';
const STYLE = 'warm, friendly, natural, clear, gentle and encouraging Taiwanese big-sister tutor delivery, comfortable pace with lively smiling intonation';
const FORCE = process.env.FORCE_REGEN === '1';
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 1));
const MIN_INTERVAL_MS = Math.max(0, Number(process.env.MIN_INTERVAL_MS || 6300));
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
let lastReqAt = 0;

fs.mkdirSync(JH_OUT_DIR, { recursive: true });
fs.mkdirSync(ELEM_OUT_DIR, { recursive: true });

function verbalizeMath(text) {
  return String(text || '')
    .replace(/²/g, '平方')
    .replace(/³/g, '三次方')
    .replace(/⁴/g, '四次方')
    .replace(/√/g, '根號')
    .replace(/≥/g, '大於等於')
    .replace(/≤/g, '小於等於')
    .replace(/≠/g, '不等於')
    .replace(/≈/g, '約等於')
    .replace(/⇒|➔|➜|→/g, '，推得')
    .replace(/±/g, '正負')
    .replace(/π/g, '拍')
    .replace(/∠/g, '角')
    .replace(/△/g, '三角形')
    .replace(/\/\//g, '平行於')
    .replace(/\|([^|]+)\|/g, '$1 的絕對值')
    .replace(/×/g, '乘以')
    .replace(/÷/g, '除以')
    .replace(/(\d+)\/(\d+)/g, '$2 分之 $1')
    .replace(/[⚠️✓✗❌✅★①②③📌🔵🟠🟢💡🎯🏆]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function addWavHeaderIfRawPcm(buf, sampleRate = 24000, channels = 1, bitDepth = 16) {
  if (buf.length >= 4 && buf.subarray(0, 4).toString('ascii') === 'RIFF') return buf;
  const byteRate = (sampleRate * channels * bitDepth) / 8;
  const blockAlign = (channels * bitDepth) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + buf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitDepth, 34);
  header.write('data', 36);
  header.writeUInt32LE(buf.length, 40);
  return Buffer.concat([header, buf]);
}

function extractAudioBase64(data) {
  const steps = Array.isArray(data?.steps) ? data.steps : [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const content = Array.isArray(steps[i]?.content) ? steps[i].content : [];
    for (let j = content.length - 1; j >= 0; j--) {
      if (content[j]?.type === 'audio' && content[j]?.data) return content[j].data;
    }
  }
  const outputs = Array.isArray(data?.outputs) ? data.outputs : [];
  for (let i = outputs.length - 1; i >= 0; i--) {
    if (outputs[i]?.type === 'audio' && outputs[i]?.data) return outputs[i].data;
  }
  if (data?.output_audio?.data) return data.output_audio.data;
  return null;
}

function encodeNormalizedMp3(rawBuf, outMp3Path) {
  const tmpWav = `${outMp3Path}.tmp.wav`;
  fs.writeFileSync(tmpWav, addWavHeaderIfRawPcm(rawBuf));
  try {
    execFileSync(
      FFMPEG,
      [
        '-y', '-loglevel', 'error',
        '-i', tmpWav,
        '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
        '-codec:a', 'libmp3lame', '-b:a', '64k', '-ar', '24000', '-ac', '1',
        outMp3Path,
      ],
      { timeout: 45000 }
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
}

async function synthesizeText(text) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/interactions';
  const body = {
    model: MODEL,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text,
            annotations: [{ type: 'speech_metadata', style: STYLE }],
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ voice: VOICE, language: LANG }],
    },
    store: false,
  };

  for (let attempt = 1; attempt <= 6; attempt++) {
    const waitGap = lastReqAt + MIN_INTERVAL_MS - Date.now();
    if (waitGap > 0) await new Promise((r) => setTimeout(r, waitGap));
    lastReqAt = Date.now();
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(45000),
      });
      if (res.ok) {
        const data = await res.json();
        const b64 = extractAudioBase64(data);
        if (b64) return Buffer.from(b64, 'base64');
      } else {
        const errText = await res.text();
        console.warn(`  [attempt ${attempt}] HTTP ${res.status}: ${errText.slice(0, 140)}`);
        if (res.status === 429) {
          const m = errText.match(/retry in (\d+)s/i);
          const waitSec = m ? Number(m[1]) + 3 : 20 * attempt;
          await new Promise((r) => setTimeout(r, waitSec * 1000));
          continue;
        }
      }
    } catch (err) {
      console.warn(`  [attempt ${attempt}] err: ${err.message}`);
    }
    if (attempt < 6) await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
  throw new Error(`Failed to synthesize: ${text.slice(0, 35)}`);
}

async function runPool(items, concurrency, fn) {
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next++;
      await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
}

function loadTasks() {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'jh-math-words-index.js'), 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'jh-math-words-scenes.js'), 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'math-words-index.js'), 'utf8'), sandbox);

  const tasks = [];

  // 1. 36 Junior High units x 3 steps = 108 clips
  const jhUnits = sandbox.window.JH_MATH_WORDS_INDEX || [];
  const { LAB_SPECS, renderUnitScene } = sandbox.window.JH_MATH_LAB_SCENES;
  for (const u of jhUnits) {
    const spec = LAB_SPECS[u.id] || LAB_SPECS[100];
    const defaultLayers = {};
    (spec.layers || []).forEach((ly) => { defaultLayers[ly.key] = ly.defaultOn !== false; });
    for (let step = 0; step < 3; step++) {
      const pt = (spec.tour && spec.tour[step]) || { p1: spec.c1[4], p2: spec.c2[4] };
      const scene = renderUnitScene(u.id, pt.p1, pt.p2, step, defaultLayers);
      const stepText = scene.explains[step] || u.summary;
      const prefix = step === 0 ? `${u.title}。` : '';
      const spoken = verbalizeMath(`${prefix}${stepText}`);
      tasks.push({
        id: `u${u.id}_s${step}`,
        outPath: path.join(JH_OUT_DIR, `u${u.id}_s${step}.mp3`),
        text: spoken,
      });
    }
  }

  // 2. 72 Elementary prior-knowledge units = 72 clips
  const elemUnits = sandbox.window.MATH_WORDS_INDEX || [];
  for (const u of elemUnits) {
    const spoken = verbalizeMath(
      `${u.title}。${u.summary}。舉個例子，${u.example}。小提醒，${u.misconception}。`
    );
    tasks.push({
      id: `e${u.id}`,
      outPath: path.join(ELEM_OUT_DIR, `e${u.id}.mp3`),
      text: spoken,
    });
  }

  return tasks;
}

async function main() {
  const tasks = loadTasks();
  console.log(`Loaded ${tasks.length} unit voice tasks (108 JH + 72 Elementary) | model=${MODEL} | voice=${VOICE} | loudnorm=-16 LUFS`);

  let done = 0;
  await runPool(tasks, CONCURRENCY, async (t) => {
    if (!FORCE && fs.existsSync(t.outPath) && fs.statSync(t.outPath).size > 1500) {
      done++;
      return;
    }
    const rawBuf = await synthesizeText(t.text);
    encodeNormalizedMp3(rawBuf, t.outPath);
    done++;
    if (done % 10 === 0 || done === tasks.length) {
      console.log(`Progress: ${done}/${tasks.length} (latest: ${t.id}.mp3)`);
    }
  });

  console.log(`\nALL ${tasks.length} UNIT VOICES GENERATED WITH GEMINI 3.8 FLASH TTS (Aoede, -16 LUFS)!`);
}

main().catch((err) => {
  console.error('\nFailed:', err.message);
  process.exit(1);
});

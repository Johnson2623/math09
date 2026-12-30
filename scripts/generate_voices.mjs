#!/usr/bin/env node
/**
 * Batch-generate studio-grade Taiwanese Mandarin ("溫柔親切的大姊姊") MP3 voice clips
 * using Google Gemini 3.8 Flash TTS (v1beta/interactions) with EBU R128 loudness normalization
 * (-16 LUFS) and embed them into ./audio/ for zero-backend GitHub Pages.
 *
 * Usage:
 *   GEMINI_API_KEY="your-key" node scripts/generate_voices.mjs
 *
 * Optional env vars:
 *   GEMINI_TTS_MODEL  (default: gemini-3.8-flash-tts)
 *   GEMINI_TTS_VOICE  (default: Aoede)
 *   FFMPEG_PATH       (optional explicit path to ffmpeg binary)
 *   FORCE_REGEN=1     (overwrite existing MP3 files)
 *   CONCURRENCY=4     (parallel synthesis workers, default 4)
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(__dirname, 'voice_manifest.json');
const AUDIO_DIR = path.join(ROOT, 'audio');

const API_KEY = process.env.GEMINI_TTS_API_KEY || process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.error('Error: Missing GEMINI_TTS_API_KEY or GEMINI_API_KEY environment variable.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const MODEL = process.env.GEMINI_TTS_MODEL || manifest.persona.model || 'gemini-3.8-flash-tts';
const VOICE = process.env.GEMINI_TTS_VOICE || manifest.persona.defaultVoice || 'Aoede';
const STYLE = manifest.persona.style || 'warm, friendly, natural, clear, gentle and encouraging Taiwanese big-sister tutor delivery, comfortable pace with lively smiling intonation';
const LANG = manifest.persona.languageCode || 'zh-TW';
const FORCE = process.env.FORCE_REGEN === '1';
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 1));
const MIN_INTERVAL_MS = Math.max(0, Number(process.env.MIN_INTERVAL_MS || 6300));
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
let lastReqAt = 0;

fs.mkdirSync(AUDIO_DIR, { recursive: true });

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

function encodeNormalizedMp3(rawBuf, outMp3Path, bitrate = '96k') {
  const tmpWav = `${outMp3Path}.tmp.wav`;
  fs.writeFileSync(tmpWav, addWavHeaderIfRawPcm(rawBuf));
  try {
    execFileSync(
      FFMPEG,
      [
        '-y', '-loglevel', 'error',
        '-i', tmpWav,
        '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
        '-codec:a', 'libmp3lame', '-b:a', bitrate, '-ar', '24000', '-ac', '1',
        outMp3Path,
      ],
      { timeout: 45000 }
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
}

async function synthesizeText(text, voiceId) {
  const spokenText = String(text || '').replace(/\s*↗\s*/g, ' ').replace(/[《》]/g, '').trim();
  const interactionsUrl = 'https://generativelanguage.googleapis.com/v1beta/interactions';
  const body = {
    model: MODEL,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text: spokenText,
            annotations: [{ type: 'speech_metadata', style: STYLE }],
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ voice: voiceId, language: LANG }],
    },
    store: false,
  };

  for (let attempt = 1; attempt <= 6; attempt++) {
    const waitGap = lastReqAt + MIN_INTERVAL_MS - Date.now();
    if (waitGap > 0) await new Promise((r) => setTimeout(r, waitGap));
    lastReqAt = Date.now();
    try {
      const res = await fetch(interactionsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(45000),
      });
      if (res.ok) {
        const data = await res.json();
        const b64 = extractAudioBase64(data);
        if (b64) return Buffer.from(b64, 'base64');
        console.warn(`  [${MODEL}] attempt ${attempt}: empty audio block`);
      } else {
        const errText = await res.text();
        console.warn(`  [${MODEL}] attempt ${attempt} HTTP ${res.status}: ${errText.slice(0, 180)}`);
        if (res.status === 429) {
          const m = errText.match(/retry in (\d+)s/i);
          const waitSec = m ? Number(m[1]) + 3 : 20 * attempt;
          await new Promise((r) => setTimeout(r, waitSec * 1000));
          continue;
        }
      }
    } catch (err) {
      console.warn(`  [${MODEL}] attempt ${attempt} error: ${err.message}`);
    }
    if (attempt < 6) await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
  throw new Error(`Gemini 3.8 TTS failed after 6 attempts for text: ${spokenText.slice(0, 30)}`);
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

async function main() {
  console.log(`Synthesizing ${manifest.clips.length} main/manual clips | model=${MODEL} | voice=${VOICE} | lang=${LANG} | loudnorm=-16 LUFS`);

  const catalog = {
    generatedAt: new Date().toISOString(),
    model: MODEL,
    persona: manifest.persona.description,
    voice: VOICE,
    languageCode: LANG,
    loudnessNormalized: 'EBU R128 -16 LUFS',
    clips: {},
  };

  await runPool(manifest.clips, CONCURRENCY, async (clip, i) => {
    const mp3Path = path.join(AUDIO_DIR, `${clip.id}.mp3`);
    if (!FORCE && fs.existsSync(mp3Path) && fs.statSync(mp3Path).size > 2000) {
      console.log(`[${i + 1}/${manifest.clips.length}] Cached ${clip.id}.mp3`);
      catalog.clips[clip.id] = `audio/${clip.id}.mp3`;
      return;
    }
    const rawBuf = await synthesizeText(clip.text, VOICE);
    encodeNormalizedMp3(rawBuf, mp3Path, '96k');
    const sz = fs.statSync(mp3Path).size;
    catalog.clips[clip.id] = `audio/${clip.id}.mp3`;
    console.log(`[${i + 1}/${manifest.clips.length}] OK ${clip.id}.mp3 (${(sz / 1024).toFixed(1)} KB, loudnorm -16 LUFS)`);
  });

  fs.writeFileSync(path.join(AUDIO_DIR, 'voices.json'), JSON.stringify(catalog, null, 2), 'utf8');
  console.log('\nAll 31 Gemini 3.8 Flash TTS Aoede clips saved to audio/ and indexed in audio/voices.json!');
}

main().catch((err) => {
  console.error('\nFailed:', err.message);
  process.exit(1);
});

#!/usr/bin/env node
/**
 * Batch-generate studio-grade Taiwanese Mandarin ("溫柔親切的大姊姊") MP3 voice clips
 * using Gemini 3.8 Flash TTS and embed them into ./audio/ for zero-backend GitHub Pages.
 *
 * Usage:
 *   GEMINI_API_KEY="your-key" node scripts/generate_voices.mjs
 *
 * Optional env vars:
 *   GEMINI_TTS_MODEL  (default: gemini-3.8-flash-tts)
 *   GEMINI_TTS_VOICE  (default: Aoede; or auto-discover zh-TW female voice if set to "auto")
 *   FORCE_REGEN=1     (overwrite existing MP3 files)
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
const STYLE = manifest.persona.style;
const LANG = manifest.persona.languageCode || 'zh-TW';
const FORCE = process.env.FORCE_REGEN === '1';

fs.mkdirSync(AUDIO_DIR, { recursive: true });

async function discoverTaiwanFemaleVoice() {
  try {
    const url = 'https://generativelanguage.googleapis.com/v1beta/voices?language_code=zh-TW&gender=female&page_size=20';
    const res = await fetch(url, { headers: { 'x-goog-api-key': API_KEY } });
    if (!res.ok) return null;
    const data = await res.json();
    const list = data.voices || [];
    if (list.length > 0) {
      console.log(`Found ${list.length} zh-TW female voices. Top candidate: ${list[0].id} (${list[0].displayName || list[0].display_name || ''})`);
      return list[0].id;
    }
  } catch (_) {
    // Fallback cleanly to configured prebuilt voice
  }
  return null;
}

function addWavHeaderIfRawPcm(buf, sampleRate = 24000, channels = 1, bitDepth = 16) {
  // Check if already RIFF/WAVE
  if (buf.length >= 4 && buf.subarray(0, 4).toString('ascii') === 'RIFF') {
    return buf;
  }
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

function convertWavToMp3(wavBuf, outMp3Path) {
  const tmpWav = `${outMp3Path}.tmp.wav`;
  fs.writeFileSync(tmpWav, wavBuf);
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmpWav, '-codec:a', 'libmp3lame', '-b:a', '96k', '-ac', '1', outMp3Path]);
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
}

async function synthesizeClip(clip, voiceId) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

  // Primary schema: Gemini 3.8 TTS (returns complete audio/wav cleanly; converted to compact MP3 locally)
  const body38 = {
    contents: [
      {
        parts: [
          {
            text: clip.text,
            speechMetadata: { style: STYLE },
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        languageCode: LANG,
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceId },
        },
      },
    },
  };

  let res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': API_KEY,
    },
    body: JSON.stringify(body38),
  });

  // Graceful fallback to standard Gemini 2.5 Flash TTS schema if 3.8 model or responseFormat isn't enabled on key
  if (!res.ok) {
    const errText = await res.text();
    console.warn(`  [info] Primary request (${MODEL}) returned ${res.status}: ${errText.slice(0, 220)}`);
    const fallbackModel = MODEL.includes('2.5') ? MODEL : 'gemini-2.5-flash-preview-tts';
    const fbEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${fallbackModel}:generateContent`;
    const body25 = {
      contents: [
        {
          parts: [
            {
              text: `請用溫柔親切的台灣國小大姊姊老師語氣，自然清晰、帶點微笑地朗讀以下內容：\n${clip.text}`,
            },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceId },
          },
        },
      },
    };
    res = await fetch(fbEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': API_KEY,
      },
      body: JSON.stringify(body25),
    });
    if (!res.ok) {
      const fbErr = await res.text();
      throw new Error(`TTS API failed (${res.status}): ${fbErr.slice(0, 300)}`);
    }
  }

  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const audioPart = parts.find((p) => p.inlineData && p.inlineData.data);
  if (!audioPart) {
    throw new Error(`No inlineData audio returned for clip ${clip.id}`);
  }

  const mime = (audioPart.inlineData.mimeType || '').toLowerCase();
  const buf = Buffer.from(audioPart.inlineData.data, 'base64');
  return { buf, mime };
}

async function main() {
  let chosenVoice = VOICE;
  if (VOICE === 'auto') {
    chosenVoice = (await discoverTaiwanFemaleVoice()) || 'Aoede';
  }
  console.log(`Synthesizing ${manifest.clips.length} clips using model=${MODEL}, voice=${chosenVoice}, lang=${LANG}`);

  const catalog = {
    generatedAt: new Date().toISOString(),
    persona: manifest.persona.description,
    voice: chosenVoice,
    clips: {},
  };

  for (let i = 0; i < manifest.clips.length; i += 1) {
    const clip = manifest.clips[i];
    const mp3Path = path.join(AUDIO_DIR, `${clip.id}.mp3`);
    const wavPath = path.join(AUDIO_DIR, `${clip.id}.wav`);

    if (!FORCE && fs.existsSync(mp3Path) && fs.statSync(mp3Path).size > 1000) {
      console.log(`[${i + 1}/${manifest.clips.length}] Skipping existing ${clip.id}.mp3`);
      catalog.clips[clip.id] = `audio/${clip.id}.mp3`;
      continue;
    }

    process.stdout.write(`[${i + 1}/${manifest.clips.length}] Generating ${clip.id} (${clip.title})... `);
    const { buf, mime } = await synthesizeClip(clip, chosenVoice);

    if (mime.includes('mpeg') || mime.includes('mp3')) {
      fs.writeFileSync(mp3Path, buf);
      catalog.clips[clip.id] = `audio/${clip.id}.mp3`;
      console.log(`OK (${(buf.length / 1024).toFixed(1)} KB mp3)`);
    } else {
      const wavBuf = addWavHeaderIfRawPcm(buf);
      try {
        convertWavToMp3(wavBuf, mp3Path);
        const sz = fs.statSync(mp3Path).size;
        catalog.clips[clip.id] = `audio/${clip.id}.mp3`;
        console.log(`OK (${(sz / 1024).toFixed(1)} KB mp3 via ffmpeg)`);
      } catch (_) {
        fs.writeFileSync(wavPath, wavBuf);
        catalog.clips[clip.id] = `audio/${clip.id}.wav`;
        console.log(`OK (${(wavBuf.length / 1024).toFixed(1)} KB wav)`);
      }
    }
  }

  fs.writeFileSync(path.join(AUDIO_DIR, 'voices.json'), JSON.stringify(catalog, null, 2), 'utf8');
  console.log('\nAll Gemini voice clips saved to audio/ and indexed in audio/voices.json!');
}

main().catch((err) => {
  console.error('\nFailed:', err.message);
  process.exit(1);
});

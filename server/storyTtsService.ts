import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import express, { type Express, type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import {
  computeStoryVoiceKey,
  normalizeStoryVoiceText,
  resolveStoryVoiceSpec,
  type GeminiVoice,
} from '../shared/storyVoiceCast.ts';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const VOICE_DIR = path.resolve(__dirname, '..', 'public', 'voice');
export const VOICE_MANIFEST_PATH = path.join(VOICE_DIR, 'manifest.json');

// TTS requires v1beta (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

const inFlight = new Map<string, Promise<SavedVoiceFile>>();
let ffmpegAvailable: boolean | null = null;
let manifestCache: Record<string, string> | null = null;

export interface SavedVoiceFile {
  filePath: string;
  publicUrl: string;
  mimeType: string;
  ext: 'mp3' | 'wav';
}

function ensureVoiceDir(): void {
  if (!fs.existsSync(VOICE_DIR)) {
    fs.mkdirSync(VOICE_DIR, { recursive: true });
  }
}

export function loadVoiceManifest(): Record<string, string> {
  if (manifestCache) return manifestCache;
  try {
    if (fs.existsSync(VOICE_MANIFEST_PATH)) {
      const raw = fs.readFileSync(VOICE_MANIFEST_PATH, 'utf8');
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        manifestCache = parsed as Record<string, string>;
        return manifestCache;
      }
    }
  } catch (err) {
    console.warn('Could not read voice manifest:', err);
  }
  manifestCache = {};
  return manifestCache;
}

export function updateVoiceManifest(key: string, publicUrl: string): void {
  ensureVoiceDir();
  const manifest = loadVoiceManifest();
  manifest[key] = publicUrl;
  const tmpPath = `${VOICE_MANIFEST_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(manifest, null, 2), 'utf8');
  fs.renameSync(tmpPath, VOICE_MANIFEST_PATH);
}

export function findExistingVoiceFile(key: string): SavedVoiceFile | null {
  const mp3Path = path.join(VOICE_DIR, `${key}.mp3`);
  if (fs.existsSync(mp3Path)) {
    return {
      filePath: mp3Path,
      publicUrl: `/voice/${key}.mp3`,
      mimeType: 'audio/mpeg',
      ext: 'mp3',
    };
  }
  const wavPath = path.join(VOICE_DIR, `${key}.wav`);
  if (fs.existsSync(wavPath)) {
    return {
      filePath: wavPath,
      publicUrl: `/voice/${key}.wav`,
      mimeType: 'audio/wav',
      ext: 'wav',
    };
  }
  return null;
}

async function hasFfmpeg(): Promise<boolean> {
  if (ffmpegAvailable !== null) return ffmpegAvailable;
  try {
    await execFileAsync('ffmpeg', ['-version']);
    ffmpegAvailable = true;
  } catch {
    ffmpegAvailable = false;
  }
  return ffmpegAvailable;
}

export async function saveVoiceAudioBuffer(
  key: string,
  wavBuffer: Buffer
): Promise<SavedVoiceFile> {
  ensureVoiceDir();
  const canCompress = await hasFfmpeg();

  if (canCompress) {
    const tmpWav = path.join(os.tmpdir(), `tts_${key}_${Date.now()}.wav`);
    const outMp3 = path.join(VOICE_DIR, `${key}.mp3`);
    try {
      fs.writeFileSync(tmpWav, wavBuffer);
      await execFileAsync('ffmpeg', [
        '-y',
        '-i',
        tmpWav,
        '-ac',
        '1',
        '-ar',
        '24000',
        '-b:a',
        '48k',
        '-loglevel',
        'error',
        outMp3,
      ]);
      const publicUrl = `/voice/${key}.mp3`;
      updateVoiceManifest(key, publicUrl);
      return {
        filePath: outMp3,
        publicUrl,
        mimeType: 'audio/mpeg',
        ext: 'mp3',
      };
    } catch (err) {
      console.warn('ffmpeg compression failed, storing wav directly:', err);
    } finally {
      try {
        if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
      } catch {
        // Ignore cleanup failure
      }
    }
  }

  const outWav = path.join(VOICE_DIR, `${key}.wav`);
  fs.writeFileSync(outWav, wavBuffer);
  const publicUrl = `/voice/${key}.wav`;
  updateVoiceManifest(key, publicUrl);
  return {
    filePath: outWav,
    publicUrl,
    mimeType: 'audio/wav',
    ext: 'wav',
  };
}

export async function synthesizeVoiceWav(
  text: string,
  voice: GeminiVoice,
  style: string
): Promise<Buffer> {
  const interaction = await audioAi.interactions.create({
    model: TTS_MODEL,
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: 'en-US',
          voice,
        },
      ],
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) {
    throw new Error('TTS model returned no audio data.');
  }
  return Buffer.from(audio.data, 'base64');
}

function isQuotaError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  const msg = String((err as { message?: string })?.message ?? err ?? '');
  return (
    status === 429 ||
    msg.includes('429') ||
    /rate limit|quota/i.test(msg)
  );
}

export function registerStoryTtsRoutes(app: Express): void {
  ensureVoiceDir();

  // Serve pre-baked & cached static voice files immediately with long cache headers.
  app.use(
    '/voice',
    express.static(VOICE_DIR, {
      maxAge: '30d',
      immutable: false,
      fallthrough: true,
    })
  );

  app.get('/api/story-tts/status', (_req: Request, res: Response) => {
    const manifest = loadVoiceManifest();
    res.json({
      bakedCount: Object.keys(manifest).length,
      hasKey: Boolean(process.env.GEMINI_API_KEY),
      model: TTS_MODEL,
    });
  });

  app.post('/api/story-tts', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const rawText = typeof body.text === 'string' ? body.text : '';
      const text = normalizeStoryVoiceText(rawText);
      if (!text) {
        res.status(400).json({ error: 'Missing dialogue text.' });
        return;
      }

      const speaker =
        typeof body.speaker === 'string' ? body.speaker.slice(0, 40) : 'narrator';
      const name = typeof body.name === 'string' ? body.name.slice(0, 80) : '';
      const portrait =
        typeof body.portrait === 'string' ? body.portrait.slice(0, 60) : '';
      const expression =
        typeof body.expression === 'string' ? body.expression.slice(0, 40) : '';
      const heroGender = body.heroGender === 'girl' ? 'girl' : 'boy';

      const params = { speaker, name, portrait, heroGender, expression, text };
      const spec = resolveStoryVoiceSpec(params);
      const key = computeStoryVoiceKey(params);

      // 1. Always serve pre-baked / disk-cached files first (no API call, no quota).
      const existing = findExistingVoiceFile(key);
      if (existing) {
        res.setHeader('Content-Type', existing.mimeType);
        res.setHeader('Cache-Control', 'public, max-age=2592000');
        res.setHeader('X-TTS-Cache', 'DISK');
        res.setHeader('X-TTS-Voice', spec.voice);
        res.setHeader('X-TTS-Url', existing.publicUrl);
        res.sendFile(existing.filePath);
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'This line is not pre-baked yet and GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
        return;
      }

      // 2. Deduplicate concurrent requests for the same line and persist to disk.
      let pending = inFlight.get(key);
      if (!pending) {
        pending = synthesizeVoiceWav(text, spec.voice, spec.style)
          .then((wavBuf) => saveVoiceAudioBuffer(key, wavBuf))
          .finally(() => {
            inFlight.delete(key);
          });
        inFlight.set(key, pending);
      }

      const saved = await pending;
      res.setHeader('Content-Type', saved.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=2592000');
      res.setHeader('X-TTS-Cache', 'SAVED');
      res.setHeader('X-TTS-Voice', spec.voice);
      res.setHeader('X-TTS-Url', saved.publicUrl);
      res.sendFile(saved.filePath);
    } catch (err: unknown) {
      if (isQuotaError(err)) {
        res.status(429).json({
          quotaExceeded: true,
          error:
            'Voice generation quota reached. Already-saved lines still play instantly; pre-bake remaining lines once quota resets.',
        });
        return;
      }
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to generate cutscene voiceover.';
      console.error('Story TTS error:', err);
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg });
    }
  });
}

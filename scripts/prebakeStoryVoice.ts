import 'dotenv/config';
import { STORY_BEATS, getHeroStoryText, type StoryDialogueLine } from '../src/data/storyData.ts';
import {
  computeStoryVoiceKey,
  normalizeStoryVoiceText,
  resolveStoryVoiceSpec,
} from '../shared/storyVoiceCast.ts';
import {
  findExistingVoiceFile,
  loadVoiceManifest,
  saveVoiceAudioBuffer,
  synthesizeVoiceWav,
  updateVoiceManifest,
} from '../server/storyTtsService.ts';

interface BakeJob {
  key: string;
  beatId: string;
  act: string;
  speaker: string;
  name: string;
  portrait?: string;
  expression?: string;
  heroGender: 'boy' | 'girl';
  text: string;
  voice: string;
  style: string;
}

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

function hasFlag(flag: string): boolean {
  return process.argv.includes(flag);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function collectJobs(filterAct?: string, filterBeat?: string): BakeJob[] {
  const seen = new Set<string>();
  const jobs: BakeJob[] = [];

  const addLine = (beatId: string, act: string, line: StoryDialogueLine) => {
    const heroClasses = line.mageText
      ? (['swordsman', 'mage'] as const)
      : (['swordsman'] as const);
    const genders =
      line.speaker === 'hero' || line.portrait === 'hero'
        ? (['boy', 'girl'] as const)
        : (['boy'] as const);

    for (const heroClass of heroClasses) {
      const text = normalizeStoryVoiceText(getHeroStoryText(line, heroClass));
      if (!text) continue;
      for (const heroGender of genders) {
        const params = {
          speaker: line.speaker,
          name: line.name,
          portrait: line.portrait,
          expression: line.expression,
          heroGender,
          text,
        };
        const spec = resolveStoryVoiceSpec(params);
        const key = computeStoryVoiceKey(params);
        if (seen.has(key)) continue;
        seen.add(key);
        jobs.push({
          key,
          beatId,
          act,
          speaker: line.speaker,
          name: line.name,
          portrait: line.portrait,
          expression: line.expression,
          heroGender,
          text,
          voice: spec.voice,
          style: spec.style,
        });
      }
    }
  };

  for (const beat of STORY_BEATS) {
    if (filterAct && beat.act !== filterAct) continue;
    if (filterBeat && beat.id !== filterBeat) continue;
    for (const line of beat.lines) {
      addLine(beat.id, beat.act, line);
      for (const choice of line.choices ?? []) {
        for (const reply of choice.replyLines ?? []) {
          addLine(beat.id, beat.act, reply);
        }
      }
    }
  }

  return jobs;
}

async function main(): Promise<void> {
  const dryRun = hasFlag('--dry-run');
  const filterAct = parseArg('--act');
  const filterBeat = parseArg('--beat');
  const limitRaw = parseArg('--limit');
  const rpmRaw = parseArg('--rpm');
  const limit = limitRaw ? Math.max(1, Number(limitRaw)) : Infinity;
  const rpm = rpmRaw ? Math.max(1, Number(rpmRaw)) : 12;
  const delayMs = Math.ceil(60_000 / rpm);

  const jobs = collectJobs(filterAct, filterBeat);
  const manifest = loadVoiceManifest();

  const missing: BakeJob[] = [];
  let alreadyBaked = 0;

  for (const job of jobs) {
    const existing = findExistingVoiceFile(job.key);
    if (existing) {
      alreadyBaked++;
      if (!manifest[job.key]) {
        updateVoiceManifest(job.key, existing.publicUrl);
      }
    } else {
      missing.push(job);
    }
  }

  console.log(
    `Story Voice Bake · Total unique lines: ${jobs.length} · Already baked: ${alreadyBaked} · Remaining: ${missing.length}`
  );

  if (dryRun) {
    const byVoice = new Map<string, number>();
    for (const j of jobs) {
      byVoice.set(j.voice, (byVoice.get(j.voice) ?? 0) + 1);
    }
    console.log(`Distinct voices used: ${byVoice.size}`);
    for (const [voice, count] of [...byVoice.entries()].sort((a, b) => b[1] - a[1])) {
      console.log(`  ${voice.padEnd(15)} ${count} lines`);
    }
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    console.error('Missing GEMINI_API_KEY. Set it before running voice bake.');
    process.exit(1);
  }

  const batch = missing.slice(0, Number.isFinite(limit) ? limit : missing.length);
  let generated = 0;

  for (let i = 0; i < batch.length; i++) {
    const job = batch[i];
    const start = Date.now();
    process.stdout.write(
      `[${i + 1}/${batch.length}] ${job.beatId} · ${job.name} (${job.voice}) ... `
    );
    try {
      const wav = await synthesizeVoiceWav(job.text, job.voice as Parameters<typeof synthesizeVoiceWav>[1], job.style);
      const saved = await saveVoiceAudioBuffer(job.key, wav);
      generated++;
      console.log(`OK -> ${saved.publicUrl}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(`ERR: ${msg}`);
      if (msg.includes('429') || /rate limit|quota/i.test(msg)) {
        console.error(
          `\nStopped early due to API rate/quota limit. Saved ${generated} new clip(s). Re-run later to resume where you left off.`
        );
        process.exit(2);
      }
    }

    if (i < batch.length - 1) {
      const elapsed = Date.now() - start;
      if (elapsed < delayMs) {
        await sleep(delayMs - elapsed);
      }
    }
  }

  console.log(
    `Done! Generated ${generated} new clip(s). Total baked: ${alreadyBaked + generated}/${jobs.length}.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

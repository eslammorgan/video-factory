// Usage: node scripts/make-video.mjs jobs/<id>.json
// 1) makes the voice-over with Google AI Studio (Gemini TTS) in ONE request
// 2) times every scene from the voice  3) renders out/<id>.mp4 with Remotion.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const FPS = 30, MIN_S = 20, MAX_S = 30, OUTRO_S = 2;
const jobPath = process.argv[2];
if (!jobPath) { console.error('usage: node scripts/make-video.mjs jobs/<id>.json'); process.exit(1); }
const job = JSON.parse(fs.readFileSync(jobPath, 'utf8'));
const style = JSON.parse(fs.readFileSync(`styles/${job.style}.json`, 'utf8'));
const id = job.id || path.basename(jobPath, '.json');
const buildDir = `public/build/${id}`;
fs.mkdirSync(buildDir, {recursive: true});
fs.mkdirSync('out', {recursive: true});

const KEY = process.env.GEMINI_API_KEY || '';
const MODELS = (process.env.TTS_MODELS || 'gemini-3.8-flash-tts,gemini-3.8-flash-lite-tts,gemini-2.5-flash-preview-tts').split(',');
const sh = (cmd, args) => execFileSync(cmd, args, {stdio: ['ignore', 'pipe', 'inherit']}).toString().trim();
const seconds = (f) => parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));

async function tts(text) {
  const body = {
    contents: [{parts: [{text: `${style.voice.instruction}\n\n${text}`}]}],
    generationConfig: {responseModalities: ['AUDIO'], speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: style.voice.name}}}},
  };
  let last = '';
  for (const model of MODELS) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': KEY}, body: JSON.stringify(body)});
    const j = await r.json().catch(() => ({}));
    const data = j?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
    if (r.ok && data) { console.log(`voice: ${model} / ${style.voice.name}`); return Buffer.from(data, 'base64'); }
    last = `${model}: ${r.status} ${j?.error?.message || 'no audio'}`;
    console.warn('TTS failed, trying next model ->', last);
  }
  throw new Error('All TTS models failed. Last error: ' + last);
}

let voice = null, voiceS = 0;
const fullText = job.scenes.map((s) => s.say).join(' ');
if (KEY) {
  const audio = await tts(fullText);
  const raw = `${buildDir}/voice-raw`;
  const isWav = audio.subarray(0, 4).toString() === 'RIFF';
  fs.writeFileSync(raw, audio);
  const inArgs = isWav ? ['-i', raw] : ['-f', 's16le', '-ar', '24000', '-ac', '1', '-i', raw];
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inArgs, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-14:TP=-1.5', '-ar', '48000', `${buildDir}/voice.wav`]);
  voiceS = seconds(`${buildDir}/voice.wav`);
  // keep the whole video between 20 and 30 seconds: speed the voice up a little if it is too long
  const maxVoice = MAX_S - OUTRO_S - 0.3;
  if (voiceS > maxVoice) {
    const tempo = Math.min(1.3, voiceS / maxVoice);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${buildDir}/voice.wav`, '-af', `atempo=${tempo.toFixed(3)}`, `${buildDir}/voice-fast.wav`]);
    fs.renameSync(`${buildDir}/voice-fast.wav`, `${buildDir}/voice.wav`);
    voiceS = seconds(`${buildDir}/voice.wav`);
    if (voiceS > maxVoice + 0.5) console.warn(`WARNING: script too long even at 1.3x (${voiceS.toFixed(1)}s). Shorten the script.`);
  }
  voice = `build/${id}/voice.wav`;
  fs.rmSync(raw);
} else {
  console.warn('No GEMINI_API_KEY: rendering a silent preview.');
}

// scene lengths: proportional to how much is said in each scene
const bodyS = Math.max(MIN_S - OUTRO_S, voice ? voiceS + 0.4 : job.scenes.length * 3);
const weights = job.scenes.map((s) => Math.max(8, s.say.length));
const sum = weights.reduce((a, b) => a + b, 0);
const sceneFrames = weights.map((w) => Math.max(45, Math.round((w / sum) * bodyS * FPS)));
const props = {style, job: {...job, id}, voice, sceneFrames, outroFrames: OUTRO_S * FPS};
fs.writeFileSync(`${buildDir}/props.json`, JSON.stringify(props));
const total = (sceneFrames.reduce((a, b) => a + b, 0) + OUTRO_S * FPS) / FPS;
console.log(`scenes: ${job.scenes.length}, total ${total.toFixed(1)}s`);

execFileSync('npx', ['remotion', 'render', 'src/index.ts', 'Video', `out/${id}.mp4`, `--props=${buildDir}/props.json`, '--codec=h264', '--crf=20'], {stdio: 'inherit'});
console.log(`done: out/${id}.mp4`);

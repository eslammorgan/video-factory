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
if (job.page === 'zad') { const {makeZad} = await import('./make-zad.mjs'); await makeZad(job, jobPath); process.exit(0); }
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
    contents: [{parts: [{text: `### DIRECTOR'S NOTES (do not read these notes aloud)\n${style.voice.instruction}\nRead ONLY the transcript below, word for word, nothing else.\n\n### TRANSCRIPT\n${text}`}]}],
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

// Wikimedia Commons fallback: public-domain / CC0 files only
async function commons(query) {
  const u = `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=${encodeURIComponent(query + ' filetype:bitmap')}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1280`;
  const j = await (await fetch(u, {headers: {'User-Agent': 'video-factory/1.0 (github.com/eslammorgan/video-factory)'}})).json().catch(() => ({}));
  const pages = Object.values(j?.query?.pages || {});
  const out = pages.map((p) => {
    const ii = p.imageinfo?.[0] || {}; const lic = (ii.extmetadata?.LicenseShortName?.value || '').toLowerCase();
    return {title: p.title.replace(/^File:/, ''), tags: [], url: ii.thumburl || ii.url, width: ii.thumbwidth || ii.width, license: lic, foreign_landing_url: ii.descriptionurl, source: 'commons'};
  }).filter((x) => x.url && /public domain|^pd|cc0/.test(x.license));
  console.log(`  commons returned ${out.length} free files for "${query}"`);
  return out;
}

// pictures: free images (CC0 / public domain only) from Openverse, one per scene
for (const [i, sc] of job.scenes.entries()) {
  sc.imageFile = null;
  if (!sc.image) continue;
  try {
    const q = encodeURIComponent(sc.image);
    const r = await fetch(`https://api.openverse.org/v1/images/?q=${q}&license=cc0,pdm&page_size=20&filter_dead=true&mature=false`, {headers: {'User-Agent': 'video-factory/1.0'}});
    // keep only pictures whose title/tags really mention the query words (Openverse search is loose)
    const words = sc.image.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    const need = 1;
    const score = (x) => { const t = `${x.title || ''} ${(x.tags || []).map((g) => g.name || g).join(' ')} ${x.description || ''}`.toLowerCase(); return words.filter((w) => t.includes(w)).length; };
    const body = await r.json().catch(() => ({}));
    let all = body.results || [];
    console.log(`image ${i}: openverse ${r.status} returned ${all.length} for "${sc.image}"${all.length ? '' : ' ' + JSON.stringify(body).slice(0, 160)}`);
    if (!all.filter((x) => score(x) >= need).length) all = all.concat(await commons(sc.image));
    const items = all
      .filter((x) => (x.width || 0) >= 700 && (x.source === 'commons' || /\.(jpe?g|png|webp)(\?|$)/i.test(x.url)) && score(x) >= need)
      .sort((a, b) => score(b) - score(a));
    for (const it of items.slice(0, 4)) {
      const img = await fetch(it.url, {headers: {'User-Agent': 'video-factory/1.0 (github.com/eslammorgan/video-factory)'}});
      const buf = Buffer.from(await img.arrayBuffer());
      if (!img.ok || buf.length < 20000) continue;
      const ext = (it.url.match(/\.(jpe?g|png|webp)/i)?.[1] || 'jpg').toLowerCase();
      fs.writeFileSync(`${buildDir}/img-${i}.${ext}`, buf);
      sc.imageFile = `build/${id}/img-${i}.${ext}`;
      sc.imageCredit = `${it.title || ''} — ${it.license} — ${it.foreign_landing_url || it.url}`;
      console.log(`image ${i}: "${sc.image}" -> ${it.license} ${it.url}`);
      break;
    }
  } catch (e) { console.warn(`image ${i} failed:`, e.message); }
  if (!sc.imageFile) console.warn(`image ${i}: nothing free found for "${sc.image}", using the drawn icon`);
}

// scene lengths: proportional to how much is said in each scene
const bodyS = Math.max(MIN_S - OUTRO_S, voice ? voiceS + 0.4 : job.scenes.length * 3);
const weights = job.scenes.map((s) => Math.max(8, s.say.replace(/<[^>]+>/g, "").length));
const sum = weights.reduce((a, b) => a + b, 0);
// every scene stays between 3 and 4 seconds
const sceneFrames = weights.map((w) => Math.min(4 * FPS, Math.max(3 * FPS, Math.round((w / sum) * bodyS * FPS))));
const props = {style, job: {...job, id}, voice, sceneFrames, outroFrames: OUTRO_S * FPS};
fs.writeFileSync(`${buildDir}/props.json`, JSON.stringify(props));
const total = (sceneFrames.reduce((a, b) => a + b, 0) + OUTRO_S * FPS) / FPS;
console.log(`scenes: ${job.scenes.length}, total ${total.toFixed(1)}s`);

execFileSync('npx', ['remotion', 'render', 'src/index.ts', 'Video', `out/${id}.mp4`, `--props=${buildDir}/props.json`, '--codec=h264', '--crf=20'], {stdio: 'inherit'});
console.log(`done: out/${id}.mp4`);

// small preview stills (one per scene) so the result can be checked without downloading the video
fs.mkdirSync(`out/preview-${id}`, {recursive: true});
let at = 0;
for (const [i, f] of sceneFrames.entries()) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', ((at + f * 0.6) / FPS).toFixed(2), '-i', `out/${id}.mp4`, '-frames:v', '1', '-vf', 'scale=360:-1', `out/preview-${id}/scene-${i + 1}.jpg`]);
  at += f;
}

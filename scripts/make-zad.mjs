// صفحة زاد: node scripts/make-video.mjs jobs/<id>.json  (make-video يحوّل هنا لما job.page = "zad")
// 1) الصوت: بس لو إسلام اعتمد صوت للصفحة (job.voice أو styles/voices.json) — غير كده الفيديو من غير راوي
// 2) طول كل مشهد من seconds (2–6 ث) أو من طول الصوت  3) رندر Remotion  4) مؤثرات من sfx_kit بـ mix.py  5) لقطات معاينة
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';

export async function makeZad(job, jobPath) {
  const FPS = 30, XFADE = 15;
  const id = job.id;
  const buildDir = `public/build/${id}`;
  fs.mkdirSync(buildDir, {recursive: true});
  fs.mkdirSync('out', {recursive: true});
  const sh = (cmd, args) => execFileSync(cmd, args, {stdio: ['ignore', 'pipe', 'inherit']}).toString().trim();
  const seconds = (f) => parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // الصوت المعتمد من إسلام فقط
  let voiceCfg = job.voice || null;
  try { const v = JSON.parse(fs.readFileSync('styles/voices.json', 'utf8')); voiceCfg = voiceCfg || v.zad || null; } catch {}
  const KEY = process.env.GEMINI_API_KEY || '';
  let voice = null, voiceS = 0;
  const said = job.scenes.map((s) => s.say || s.dua || s.text || '').filter(Boolean);
  if (voiceCfg && KEY && said.length) {
    const body = {contents: [{parts: [{text: `### DIRECTOR'S NOTES (do not read these notes aloud)\n${voiceCfg.instruction || ''}\nRead ONLY the transcript below, word for word, nothing else.\n\n### TRANSCRIPT\n${said.join('\n')}`}]}],
      generationConfig: {responseModalities: ['AUDIO'], speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: voiceCfg.name}}}}};
    const model = voiceCfg.model || 'gemini-3.8-flash-tts';
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': KEY}, body: JSON.stringify(body)});
    const j = await r.json().catch(() => ({}));
    const data = j?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
    if (!data) throw new Error('TTS failed: ' + (j?.error?.message || r.status));
    const audio = Buffer.from(data, 'base64'); const raw = `${buildDir}/voice-raw`; fs.writeFileSync(raw, audio);
    const inArgs = audio.subarray(0, 4).toString() === 'RIFF' ? ['-i', raw] : ['-f', 's16le', '-ar', '24000', '-ac', '1', '-i', raw];
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inArgs, '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '48000', `${buildDir}/voice.wav`]);
    fs.rmSync(raw); voice = `build/${id}/voice.wav`; voiceS = seconds(`${buildDir}/voice.wav`);
    console.log(`voice ${voiceCfg.name}: ${voiceS.toFixed(1)} s`);
  } else {
    console.log('No approved voice for زاد yet — rendering without narration (Eslam chooses the voice).');
  }

  // أطوال المشاهد (2–6 ث). لو فيه صوت، الأطوال تتوزع على الكلام
  let frames = job.scenes.map((s) => Math.round(clamp(s.seconds || 3.4, 2, 6) * FPS));
  if (voice) {
    const w = job.scenes.map((s) => Math.max(6, (s.say || s.dua || s.text || '').length));
    const sum = w.reduce((a, b) => a + b, 0);
    const total = voiceS * FPS + XFADE * (job.scenes.length - 1) + 20;
    frames = w.map((x) => Math.round(clamp((x / sum) * total, 2 * FPS, 6 * FPS)));
  }
  const props = {job, frames, voice};
  fs.writeFileSync(`${buildDir}/props.json`, JSON.stringify(props));
  const starts = []; let t = 0;
  frames.forEach((f, i) => { starts.push(t); t += f - (i < frames.length - 1 ? XFADE : 0); });
  console.log(`scenes: ${frames.length}, total ${(t / FPS).toFixed(1)} s`);

  execFileSync('npx', ['remotion', 'render', 'src/index.ts', 'Zad', `${buildDir}/video.mp4`, `--props=${buildDir}/props.json`, '--codec=h264', '--crf=20', '--enforce-audio-track'], {stdio: 'inherit'});

  // المؤثرات: timeline بأسماء أحداث event_map.json، والمكس بـ mix.py (8 dB زي القواعد)
  const ev = []; const sec = (f) => +(f / FPS).toFixed(2);
  job.scenes.forEach((s, i) => {
    const st = starts[i], dur = frames[i];
    const day = ['garden', 'paradise', 'room'].includes(s.setting) || s.sky === 'day';
    ev.push({t: sec(st + 2), event: `ambience:${day ? 'day' : 'night'}`, dur: +(dur / FPS).toFixed(2)});
    if (i > 0) ev.push({t: sec(st), event: 'scene_transition_soft'});
    if ((s.kind || 'dua') === 'sources') { ev.push({t: sec(st + 8), event: 'title_in'}); ev.push({t: sec(st + 34), event: 'ending_card'}); return; }
    ev.push({t: sec(st + 8), event: 'title_in'});
    if ((s.keywords || []).length || s.keyword) ev.push({t: sec(st + 18), event: 'keyword_highlight'});
    (s.badges || []).slice(0, 4).forEach((b, k) => ev.push({t: sec(st + 22 + k * 14), event: 'keyword_highlight'}));
    if (s.effect === 'heart_glow') ev.push({t: sec(st + 26), event: 'heart_appears'});
    if (s.effect === 'sparkles' || s.effect === 'dome' || s.prophet) ev.push({t: sec(st + 22), event: 'spiritual_sparkle'});
    if (s.pose === 'watering') ev.push({t: sec(st + 12), event: 'water_drop'});
    if (s.prophet) ev.push({t: sec(st + 6), event: 'glow_on'});
  });
  fs.writeFileSync(`${buildDir}/timeline.json`, JSON.stringify(ev, null, 1));
  execFileSync('python3', ['sfx_kit/mix.py', `${buildDir}/video.mp4`, `${buildDir}/timeline.json`, `out/${id}.mp4`, '--sfx_db', '8'], {stdio: 'inherit'});
  console.log(`done: out/${id}.mp4`);

  // لقطة من نص كل مشهد للمراجعة
  fs.mkdirSync(`out/preview-${id}`, {recursive: true});
  frames.forEach((f, i) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', ((starts[i] + f * 0.6) / FPS).toFixed(2), '-i', `out/${id}.mp4`, '-frames:v', '1', '-vf', 'scale=360:-1', `out/preview-${id}/scene-${i + 1}.jpg`]));
}

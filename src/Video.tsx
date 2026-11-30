import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from './Icons';

export type Scene = {text: string; say: string; icon?: string; sfx?: string; highlight?: string};
export type Style = {
  category: string; page: string; handle: string; headingFont: string; bodyFont: string;
  background: [string, string]; text: string; accent: string; logoIcon: string; religious: boolean;
  sfx: {intro: string; scene: string; outro: string};
};
export type Props = {
  style: Style;
  job: {id: string; title: string; scenes: Scene[]; cta?: string};
  voice: string | null;          // path inside public/
  sceneFrames: number[];         // length of every scene in frames (computed from the voice)
  outroFrames: number;
};

const fontsLoaded: Record<string, Promise<void>> = {};
function useFonts(names: string[]) {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(names.map((n) => {
      if (!fontsLoaded[n]) {
        const f = new FontFace(n, `url(${staticFile(`fonts/${n}.ttf`)})`);
        fontsLoaded[n] = f.load().then((x) => { document.fonts.add(x); });
      }
      return fontsLoaded[n];
    })).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle, names]);
}

const Background: React.FC<{s: Style}> = ({s}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 60) * 40;
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${40 + drift / 10}%, ${s.background[0]}, ${s.background[1]} 75%)`}}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{position: 'absolute', left: (i * 173) % 1000, top: ((i * 331 + frame * (0.4 + i * 0.1)) % 2100) - 100,
          width: 14 + i * 6, height: 14 + i * 6, borderRadius: '50%', background: s.accent, opacity: 0.12}} />
      ))}
    </AbsoluteFill>
  );
};

const Header: React.FC<{s: Style}> = ({s}) => (
  <div style={{position: 'absolute', top: 110, width: '100%', textAlign: 'center', direction: 'rtl'}}>
    <div style={{fontFamily: s.headingFont, fontSize: 64, color: s.text, opacity: 0.95}}>{s.page}</div>
    <div style={{fontFamily: 'Cairo', fontSize: 30, color: s.accent, direction: 'ltr', marginTop: 4}}>{s.handle}</div>
  </div>
);

// Splits the line into words and reveals them one by one; the `highlight` word gets the accent color.
const Words: React.FC<{text: string; highlight?: string; s: Style; frames: number}> = ({text, highlight, s, frames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(/\s+/);
  const per = Math.max(2, Math.min(6, Math.floor((frames * 0.5) / Math.max(1, words.length))));
  const big = text.length < 22 ? 110 : text.length < 45 ? 88 : 70;
  return (
    <div style={{direction: 'rtl', textAlign: 'center', fontFamily: s.bodyFont, fontWeight: 800, fontSize: big, lineHeight: 1.35, color: s.text, padding: '0 110px'}}>
      {words.map((w, i) => {
        const p = spring({frame: frame - i * per, fps, config: {damping: 14, mass: 0.6}});
        const hl = highlight && w.includes(highlight);
        return (
          <span key={i} style={{display: 'inline-block', margin: '0 10px', opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.8 + p * 0.2})`,
            color: hl ? s.accent : s.text, textShadow: '0 6px 24px rgba(0,0,0,.35)'}}>{w}</span>
        );
      })}
    </div>
  );
};

const SceneView: React.FC<{scene: Scene; s: Style; frames: number; first: boolean}> = ({scene, s, frames, first}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 11, mass: 0.7}});
  const out = interpolate(frame, [frames - 6, frames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const float = Math.sin(frame / 12) * 10;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: out}}>
      <div style={{transform: `scale(${pop}) translateY(${float}px) rotate(${(1 - pop) * -20}deg)`, marginTop: -80, marginBottom: 50}}>
        <Icon name={scene.icon || s.logoIcon} color={s.text} accent={s.accent} size={first ? 420 : 360} />
      </div>
      <Words text={scene.text} highlight={scene.highlight} s={s} frames={frames} />
    </AbsoluteFill>
  );
};

const Outro: React.FC<{s: Style; cta?: string}> = ({s, cta}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', direction: 'rtl'}}>
      <div style={{transform: `scale(${p})`, textAlign: 'center'}}>
        <Icon name={s.logoIcon} color={s.text} accent={s.accent} size={300} />
        <div style={{fontFamily: s.headingFont, fontSize: 150, color: s.text, marginTop: 20}}>{s.page}</div>
        <div style={{fontFamily: 'Cairo', fontWeight: 700, fontSize: 52, color: s.accent, marginTop: 20}}>{cta || 'تابعنا علشان تعرف أكتر'}</div>
        <div style={{fontFamily: 'Cairo', fontSize: 40, color: s.text, direction: 'ltr', marginTop: 10, opacity: 0.85}}>{s.handle}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Video: React.FC<Props> = ({style: s, job, voice, sceneFrames, outroFrames}) => {
  useFonts(Array.from(new Set([s.headingFont, s.bodyFont, 'Cairo', 'Changa'])));
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const starts: number[] = [];
  sceneFrames.reduce((acc, f) => { starts.push(acc); return acc + f; }, 0);
  const total = sceneFrames.reduce((a, b) => a + b, 0);
  const sfx = (name: string, vol: number) => <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />;
  const ambient = /wind|hum|tone/.test(s.sfx.intro);
  return (
    <AbsoluteFill style={{background: s.background[1]}}>
      <Background s={s} />
      <Header s={s} />
      {voice ? <Audio src={staticFile(voice)} /> : null}
      <Sequence durationInFrames={ambient ? total : 60}>{sfx(s.sfx.intro, ambient ? 0.25 : 0.6)}</Sequence>
      {job.scenes.map((sc, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={sceneFrames[i]}>
          <SceneView scene={sc} s={s} frames={sceneFrames[i]} first={i === 0} />
          {i > 0 ? sfx(sc.sfx || s.sfx.scene, s.religious ? 0.35 : 0.5) : null}
        </Sequence>
      ))}
      <Sequence from={total} durationInFrames={outroFrames}>
        <Outro s={s} cta={job.cta} />
        {sfx(s.sfx.outro, 0.6)}
      </Sequence>
      <div style={{position: 'absolute', bottom: 70, left: 120, right: 120, height: 10, borderRadius: 5, background: 'rgba(255,255,255,.18)'}}>
        <div style={{width: `${(frame / durationInFrames) * 100}%`, height: '100%', borderRadius: 5, background: s.accent}} />
      </div>
    </AbsoluteFill>
  );
};

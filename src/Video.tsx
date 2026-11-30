import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from './Icons';
import {StickMan, Pose} from './StickMan';

export type Kind = 'hook' | 'problem' | 'solution' | 'tip' | 'fact' | 'warning';
export type Scene = {kind?: Kind; text: string; say: string; image?: string; imageFile?: string | null; icon?: string; pose?: Pose; sfx?: string; highlight?: string};
export type Style = {
  category: string; page: string; handle: string; headingFont: string; bodyFont: string;
  background: [string, string]; text: string; accent: string; card?: string; ink?: string; skin?: string;
  logoIcon: string; religious: boolean; presenter?: boolean;
  sfx: {intro: string; scene: string; outro: string};
};
export type Props = {
  style: Style;
  job: {id: string; title: string; scenes: Scene[]; cta?: string};
  voice: string | null;
  sceneFrames: number[];
  outroFrames: number;
};

const KIND: Record<Kind, {label: string; color: string; icon: string}> = {
  hook: {label: 'تعرف؟', color: '#1d3557', icon: 'question'},
  problem: {label: 'المشكلة', color: '#d62828', icon: 'warning'},
  solution: {label: 'الحل', color: '#2a9d8f', icon: 'check'},
  tip: {label: 'نصيحة', color: '#1d3557', icon: 'bulb'},
  fact: {label: 'معلومة', color: '#1d3557', icon: 'bulb'},
  warning: {label: 'خلي بالك', color: '#d62828', icon: 'warning'},
};
const DEFAULT_POSE: Record<Kind, Pose> = {hook: 'explain', problem: 'shrug', solution: 'point', tip: 'point', fact: 'explain', warning: 'warn'};

const loaded: Record<string, Promise<void>> = {};
function useFonts(names: string[]) {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(names.map((n) => (loaded[n] ||= new FontFace(n, `url(${staticFile(`fonts/${n}.ttf`)})`).load().then((f) => { document.fonts.add(f); }))))
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h, names]);
}

const Background: React.FC<{s: Style}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `linear-gradient(165deg, ${s.background[0]} 0%, ${s.background[1]} 100%)`}}>
      {/* soft rays + dots so the background is never flat */}
      <div style={{position: 'absolute', inset: -400, background: `repeating-conic-gradient(from ${frame / 4}deg at 50% 40%, rgba(255,255,255,.07) 0deg 10deg, transparent 10deg 20deg)`}} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} style={{position: 'absolute', left: (i * 157) % 1000, top: ((i * 293 + frame * (0.6 + i * 0.15)) % 2100) - 100,
          width: 18 + i * 5, height: 18 + i * 5, borderRadius: '50%', background: '#fff', opacity: 0.16}} />
      ))}
    </AbsoluteFill>
  );
};

const Header: React.FC<{s: Style}> = ({s}) => (
  <div style={{position: 'absolute', top: 90, width: '100%', display: 'flex', justifyContent: 'center', direction: 'rtl'}}>
    <div style={{background: s.ink, color: '#fff', borderRadius: 60, padding: '10px 38px', fontFamily: s.headingFont, fontSize: 54, boxShadow: '0 8px 0 rgba(0,0,0,.15)'}}>{s.page}</div>
  </div>
);

// The picture of the thing being explained, in a white card with a slow zoom.
const Picture: React.FC<{scene: Scene; s: Style; local: number; frames: number}> = ({scene, s, local, frames}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: local, fps, config: {damping: 13, mass: 0.7}});
  const zoom = interpolate(local, [0, frames], [1.05, 1.18]);
  const k = KIND[scene.kind || 'fact'];
  return (
    <div style={{position: 'absolute', top: 210, left: 70, right: 70, height: 780, transform: `scale(${0.85 + pop * 0.15}) rotate(${(1 - pop) * -4}deg)`, opacity: pop}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 48, background: s.card, border: `10px solid ${s.ink}`, overflow: 'hidden', boxShadow: '0 24px 0 rgba(0,0,0,.18)'}}>
        {scene.imageFile
          ? <Img src={staticFile(scene.imageFile)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
          : <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${zoom})`}}>
              <Icon name={scene.icon || s.logoIcon} color={s.ink!} accent={s.background[1]} size={520} />
            </div>}
        {scene.kind === 'problem' || scene.kind === 'warning'
          ? <div style={{position: 'absolute', inset: 0, background: 'rgba(214,40,40,.12)'}} /> : null}
      </div>
      {/* label: المشكلة / الحل ... */}
      <div style={{position: 'absolute', top: -34, right: 40, background: k.color, color: '#fff', borderRadius: 40, padding: '8px 34px',
        fontFamily: 'Cairo', fontWeight: 900, fontSize: 52, display: 'flex', alignItems: 'center', gap: 12, direction: 'rtl', boxShadow: '0 8px 0 rgba(0,0,0,.2)',
        transform: `scale(${spring({frame: local - 6, fps, config: {damping: 9}})})`}}>
        <Icon name={k.icon} color="#fff" accent="#fff" size={56} />{k.label}
      </div>
    </div>
  );
};

const Caption: React.FC<{scene: Scene; s: Style; local: number}> = ({scene, s, local}) => {
  const {fps} = useVideoConfig();
  const words = scene.text.split(/\s+/);
  const big = scene.text.length < 24 ? 92 : scene.text.length < 40 ? 76 : 62;
  return (
    <div style={{position: 'absolute', top: 1030, left: 60, right: 60, minHeight: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl',
      background: s.ink, borderRadius: 40, padding: '20px 36px', boxShadow: '0 14px 0 rgba(0,0,0,.18)'}}>
      <div style={{textAlign: 'center', fontFamily: s.bodyFont, fontWeight: 900, fontSize: big, lineHeight: 1.3, color: '#fff'}}>
        {words.map((w, i) => {
          const p = spring({frame: local - i * 2, fps, config: {damping: 12, mass: 0.5}});
          const hl = scene.highlight && w.includes(scene.highlight);
          return <span key={i} style={{display: 'inline-block', margin: '0 8px', opacity: p, transform: `translateY(${(1 - p) * 30}px)`, color: hl ? s.background[0] : '#fff'}}>{w}</span>;
        })}
      </div>
    </div>
  );
};

const SceneView: React.FC<{scene: Scene; s: Style; frames: number}> = ({scene, s, frames}) => {
  const local = useCurrentFrame();
  const {fps} = useVideoConfig();
  const out = interpolate(local, [frames - 5, frames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const kind = scene.kind || 'fact';
  const manIn = spring({frame: local, fps, config: {damping: 14}});
  return (
    <AbsoluteFill style={{opacity: out}}>
      <Picture scene={scene} s={s} local={local} frames={frames} />
      <Caption scene={scene} s={s} local={local} />
      {s.presenter !== false ? (
        <div style={{position: 'absolute', left: 30, top: 1285, transform: `translateX(${(1 - manIn) * -260}px)`}}>
          <StickMan pose={scene.pose || DEFAULT_POSE[kind]} color={s.ink!} skin={s.skin || '#fff'} accent={KIND[kind].color} talking={local < frames - 8} size={360} local={local} />
        </div>
      ) : null}
      {/* big round sign next to the presenter: ? / ! / ✓ */}
      <div style={{position: 'absolute', left: 470, top: 1360, width: 300, height: 300, borderRadius: '50%', background: KIND[kind].color,
        border: `10px solid ${s.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 0 rgba(0,0,0,.18)',
        transform: `scale(${spring({frame: local - 8, fps, config: {damping: 8}})}) rotate(${Math.sin(local / 8) * 6}deg)`}}>
        <Icon name={KIND[kind].icon} color={KIND[kind].color} accent="#fff" size={190} />
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{s: Style; cta?: string}> = ({s, cta}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', direction: 'rtl'}}>
      <div style={{transform: `scale(${p})`, textAlign: 'center', background: s.ink, borderRadius: 60, padding: '60px 70px', margin: '0 70px'}}>
        <div style={{fontFamily: s.headingFont, fontSize: 130, color: s.background[0]}}>{s.page}</div>
        <div style={{fontFamily: 'Cairo', fontWeight: 800, fontSize: 50, color: '#fff', marginTop: 20}}>{cta || 'تابعنا علشان تعرف أكتر'}</div>
        <div style={{fontFamily: 'Cairo', fontSize: 40, color: '#fff', direction: 'ltr', marginTop: 10, opacity: 0.8}}>{s.handle}</div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 1290}}>
        <StickMan pose="cheer" color={s.ink!} skin={s.skin || '#fff'} accent={s.background[1]} talking={false} size={300} local={frame} />
      </div>
    </AbsoluteFill>
  );
};

export const Video: React.FC<Props> = ({style, job, voice, sceneFrames, outroFrames}) => {
  const s: Style = {card: '#fff', ink: '#1d1a2f', skin: '#fff', ...style};
  useFonts(Array.from(new Set([s.headingFont, s.bodyFont, 'Cairo'])));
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
      <Sequence durationInFrames={ambient ? total : 45}>{sfx(s.sfx.intro, ambient ? 0.25 : 0.55)}</Sequence>
      {job.scenes.map((sc, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={sceneFrames[i]}>
          <SceneView scene={sc} s={s} frames={sceneFrames[i]} />
          {i > 0 ? sfx(sc.sfx || (sc.kind === 'problem' ? 'error' : sc.kind === 'solution' ? 'success' : s.sfx.scene), s.religious ? 0.3 : 0.45) : null}
        </Sequence>
      ))}
      <Sequence from={total} durationInFrames={outroFrames}>
        <Outro s={s} cta={job.cta} />
        {sfx(s.sfx.outro, 0.6)}
      </Sequence>
      <div style={{position: 'absolute', top: 40, left: 80, right: 80, height: 12, borderRadius: 6, background: 'rgba(0,0,0,.15)'}}>
        <div style={{width: `${(frame / durationInFrames) * 100}%`, height: '100%', borderRadius: 6, background: s.ink}} />
      </div>
    </AbsoluteFill>
  );
};

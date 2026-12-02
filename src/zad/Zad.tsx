import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

/* صفحة زاد — أدعية فقط. القواعد: rules/00_general_rules.md ثم rules/01_zad.md
   طولي 1080×1920، 30fps، مشاهد 2–6 ث بتلاشي 0.5 ث، لوجو فوق اليمين، الدعاء مشكّل بين 10% و16%،
   كلمة ذهبية وتحتها خط، ترجمة إنجليزية صغيرة، شخصية بدون وجه في النص (45–62%)، رمز pop مع الكلمة،
   سما بتتحوّل ليل/فجر/نهار، توقيع «زاد» عند 78% بنقطة ذهبية، مفيش حركة كاميرا. */

const C = {night1: '#0C0F26', night2: '#25243D', sky: '#8FBCE4', grass: '#589E49', cream: '#E7DEC6', earth: '#806646', cloud: '#9BAEBF', gold: '#E0BF5B', white: '#F6F8F6'};
const W = 1080, H = 1920;
export const XFADE = 15; // 0.5 s crossfade

export type Pose = 'raise_hands' | 'sujood' | 'sitting' | 'watering' | 'standing';
export type Sky = 'night' | 'dawn' | 'day';
export type ZadScene = {
  kind?: 'dua' | 'hook' | 'sources';
  dua?: string;            // نص الدعاء بالتشكيل الكامل
  keyword?: string;        // الكلمة الذهبية (لازم تكون جزء من كلمة في الدعاء بنفس التشكيل)
  en?: string;             // الترجمة الإنجليزية
  source?: string;         // المصدر (سورة:آية / كتاب الحديث ورقمه)
  text?: string;           // للهوك
  pose?: Pose;
  symbol?: string;         // heart | star | garden | moon | sun | cloud | book | house | plane | drop | hands | light
  sky?: Sky;
  prophet?: string;        // لو الدعاء على لسان نبي: اسمه، والشخصية تبقى سيلويت نور أبيض
  sources?: string[];      // لمشهد المصادر في الآخر
};
export type ZadProps = {job: {id: string; title?: string; scenes: ZadScene[]}; frames: number[]; voice: string | null};

const loaded: Record<string, Promise<void>> = {};
function useFonts(list: [string, string][]) {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(list.map(([fam, file]) => (loaded[fam] ||= new FontFace(fam, `url(${staticFile('fonts/' + file)})`).load().then((f) => { document.fonts.add(f); }))))
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
}

const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/* ---------- السما والأرض ---------- */
const SKY: Record<Sky, [string, string, string]> = {
  night: [C.night1, C.night2, '#3A3858'],
  dawn: [C.night2, '#6F6C93', '#E9B98A'],
  day: ['#5FA0D6', C.sky, '#CFE3F2'],
};
const Backdrop: React.FC<{sky: Sky}> = ({sky}) => {
  const f = useCurrentFrame();
  const [a, b, c] = SKY[sky];
  const stars = sky !== 'day';
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${a} 0%, ${b} 55%, ${c} 78%)`}} />
      {stars ? Array.from({length: 38}).map((_, i) => {
        const x = (i * 271) % W, y = 60 + ((i * 137) % 1050), r = 1.5 + (i % 3);
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(f / 18 + i));
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: C.white, opacity: (sky === 'dawn' ? 0.45 : 0.9) * tw}} />;
      }) : null}
      {sky === 'night' ? <div style={{position: 'absolute', left: 120, top: 470, width: 120, height: 120, borderRadius: '50%', boxShadow: `-26px 10px 0 0 ${C.cream}`}} /> : null}
      {sky === 'day' ? <div style={{position: 'absolute', left: 110, top: 440, width: 130, height: 130, borderRadius: '50%', background: '#FFE7A3', boxShadow: '0 0 90px 30px rgba(255,231,163,.55)'}} /> : null}
      {sky === 'dawn' ? <div style={{position: 'absolute', left: W / 2 - 160, top: 1120, width: 320, height: 320, borderRadius: '50%', background: '#F6C98E', opacity: 0.55, filter: 'blur(30px)'}} /> : null}
      {/* سحاب */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', top: 560 + i * 120, left: ((i * 380 + f * (0.25 + i * 0.1)) % (W + 400)) - 300, width: 260, height: 54, borderRadius: 40,
          background: sky === 'day' ? '#FFFFFF' : C.cloud, opacity: sky === 'day' ? 0.85 : 0.25}} />
      ))}
      {/* أرض: تل عشب + طبقة تراب */}
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <path d={`M0 1260 Q ${W * 0.3} 1150 ${W * 0.55} 1200 T ${W} 1180 V ${H} H 0 Z`} fill={sky === 'night' ? '#2F5B2A' : C.grass} />
        <path d={`M0 1360 Q ${W * 0.5} 1300 ${W} 1350 V ${H} H 0 Z`} fill={sky === 'night' ? '#4A3B28' : C.earth} opacity={0.9} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- الشخصية: من غير أي تفاصيل وجه ---------- */
const Person: React.FC<{pose: Pose; glow: boolean; local: number}> = ({pose, glow, local}) => {
  const draw = ease(local, 4, 26);          // رسم تدريجي للخطوط
  const fill = ease(local, 18, 32);         // بعدين التلوين
  const breathe = Math.sin(local / 16) * 3;
  const skin = glow ? '#FFFFFF' : C.cream, robe = glow ? '#FFFFFF' : '#5B6E8C', scarf = glow ? '#FFFFFF' : C.earth, line = glow ? '#FFFFFF' : '#1B1D33';
  const stroke = {stroke: line, strokeWidth: glow ? 0 : 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw};
  const lift = pose === 'raise_hands' ? Math.sin(local / 20) * 4 : 0;
  let body: React.ReactNode;
  if (pose === 'sujood') {
    body = (<g>
      <rect x={20} y={300} width={300} height={22} rx={8} fill="#8C3B3B" opacity={fill} />
      <path d="M70 300 Q 90 210 190 220 Q 260 230 280 300 Z" fill={robe} fillOpacity={fill} {...stroke} />
      <circle cx={70} cy={282} r={30} fill={skin} fillOpacity={fill} {...stroke} />
      <path d="M95 300 L 60 300" {...stroke} fill="none" />
    </g>);
  } else if (pose === 'sitting') {
    body = (<g transform={`translate(0 ${breathe})`}>
      <path d="M90 320 Q 170 280 250 320 L 240 200 Q 170 160 100 200 Z" fill={robe} fillOpacity={fill} {...stroke} />
      <path d="M112 142 Q 112 82 170 82 Q 228 82 228 142 L 232 205 Q 170 192 108 205 Z" fill={scarf} fillOpacity={fill} {...stroke} />
      <ellipse cx={170} cy={144} rx={38} ry={44} fill={skin} fillOpacity={fill} {...stroke} />
      <path d="M115 240 Q 160 270 200 250 M225 240 Q 190 270 150 255" fill="none" {...stroke} />
    </g>);
  } else {
    // واقف: رفع إيدين / سقي ورد / وقفة
    const armL = pose === 'raise_hands' ? `M135 175 Q 100 150 105 ${100 - lift}` : pose === 'watering' ? 'M135 175 Q 110 215 120 250' : 'M135 175 Q 110 230 118 280';
    const armR = pose === 'raise_hands' ? `M205 175 Q 240 150 235 ${100 - lift}` : pose === 'watering' ? 'M205 175 Q 250 200 285 205' : 'M205 175 Q 230 230 222 280';
    body = (<g transform={`translate(0 ${breathe})`}>
      <path d="M118 165 Q 170 140 222 165 L 245 330 Q 170 345 95 330 Z" fill={robe} fillOpacity={fill} {...stroke} />
      <path d={armL} fill="none" {...stroke} stroke={glow ? '#FFFFFF' : robe} strokeWidth={22} />
      <path d={armR} fill="none" {...stroke} stroke={glow ? '#FFFFFF' : robe} strokeWidth={22} />
      {pose === 'raise_hands' ? <><circle cx={105} cy={92 - lift} r={13} fill={skin} fillOpacity={fill} /><circle cx={235} cy={92 - lift} r={13} fill={skin} fillOpacity={fill} /></> : null}
      {!glow ? <path d="M112 112 Q 112 52 170 52 Q 228 52 228 112 L 232 178 Q 170 165 108 178 Z" fill={scarf} fillOpacity={fill} {...stroke} /> : null}
      <ellipse cx={170} cy={114} rx={38} ry={44} fill={skin} fillOpacity={fill} {...stroke} />
      {pose === 'watering' ? (<g opacity={fill}>
        <path d="M270 190 h50 v40 h-50 z M320 200 l45 -25" fill={C.cloud} stroke={line} strokeWidth={5} />
        {[0, 1, 2].map((i) => <circle key={i} cx={365 + i * 6} cy={190 + ((local * 4 + i * 20) % 90)} r={5} fill="#7FC3F0" />)}
        <path d="M370 330 v-60" stroke={C.grass} strokeWidth={8} /><circle cx={370} cy={262} r={16} fill="#E86F8A" />
      </g>) : null}
    </g>);
  }
  return (
    <svg viewBox="0 0 400 360" width={470} height={423} style={{overflow: 'visible', filter: glow ? 'drop-shadow(0 0 28px rgba(255,255,255,.95)) drop-shadow(0 0 60px rgba(255,255,255,.6))' : 'none'}}>
      {body}
    </svg>
  );
};

/* ---------- الرمز اللي بيعمل pop مع الكلمة الذهبية ---------- */
const Symbol: React.FC<{name: string}> = ({name}) => {
  const g = C.gold;
  const s: Record<string, React.ReactNode> = {
    heart: <path d="M50 85 C 10 55 5 25 28 15 C 42 9 50 20 50 28 C 50 20 58 9 72 15 C 95 25 90 55 50 85 Z" fill={g} />,
    star: <path d="M50 8 L61 38 L93 38 L67 57 L77 88 L50 70 L23 88 L33 57 L7 38 L39 38 Z" fill={g} />,
    moon: <path d="M62 10 A 40 40 0 1 0 62 90 A 32 32 0 1 1 62 10 Z" fill={g} />,
    sun: <g><circle cx={50} cy={50} r={22} fill={g} />{Array.from({length: 8}).map((_, i) => <rect key={i} x={48} y={4} width={4} height={16} rx={2} fill={g} transform={`rotate(${i * 45} 50 50)`} />)}</g>,
    garden: <g><path d="M15 85 Q 50 55 85 85 Z" fill={C.grass} /><path d="M50 80 V 35" stroke={g} strokeWidth={5} /><circle cx={50} cy={30} r={14} fill={g} /><circle cx={30} cy={60} r={8} fill={g} /><circle cx={72} cy={60} r={8} fill={g} /></g>,
    cloud: <path d="M25 70 a18 18 0 0 1 4 -35 a24 24 0 0 1 44 6 a15 15 0 0 1 2 29 Z" fill={g} />,
    book: <g><path d="M50 25 Q 30 15 10 22 V 80 Q 30 73 50 82 Z" fill={g} /><path d="M50 25 Q 70 15 90 22 V 80 Q 70 73 50 82 Z" fill={g} opacity={0.8} /></g>,
    house: <path d="M50 12 L90 46 H78 V 88 H22 V 46 H10 Z" fill={g} />,
    plane: <path d="M10 55 L90 30 L70 50 L90 70 Z M40 55 L35 80 L50 62" fill={g} />,
    drop: <path d="M50 10 C 70 40 80 55 80 66 A 30 30 0 0 1 20 66 C 20 55 30 40 50 10 Z" fill={g} />,
    hands: <g fill={g}><path d="M30 85 Q 22 50 30 25 Q 38 20 40 30 L 44 60 Z" /><path d="M70 85 Q 78 50 70 25 Q 62 20 60 30 L 56 60 Z" /></g>,
    light: <g><circle cx={50} cy={50} r={18} fill={g} /><circle cx={50} cy={50} r={36} fill="none" stroke={g} strokeWidth={3} opacity={0.6} /></g>,
  };
  return <svg viewBox="0 0 100 100" width={130} height={130}>{s[name] || s.star}</svg>;
};

/* ---------- نص الدعاء: كلمة ذهبية وتحتها خط بيترسم ---------- */
const DuaText: React.FC<{scene: ZadScene; local: number; frames: number}> = ({scene, local, frames}) => {
  const inA = ease(local, 6, 20), out = 1 - ease(local, frames - 10, frames);
  const words = (scene.dua || '').split(/\s+/).filter(Boolean);
  const len = (scene.dua || '').length;
  const size = len < 20 ? 88 : len < 34 ? 76 : len < 50 ? 64 : 56;
  const kw = (scene.keyword || '').trim();
  const line = ease(local, 22, 38);
  return (
    <div style={{position: 'absolute', top: 175, left: 110, right: 220, textAlign: 'center', direction: 'rtl', opacity: inA * out, transform: `translateY(${(1 - inA) * 26}px)`}}>
      <div style={{fontFamily: 'AmiriZ', fontSize: size, lineHeight: 1.55, color: C.white, textShadow: '0 4px 18px rgba(0,0,0,.35)'}}>
        {words.map((w, i) => {
          const hit = kw && (w === kw || w.includes(kw));
          return (
            <span key={i} style={{display: 'inline-block', margin: '0 10px', position: 'relative', color: hit ? C.gold : C.white}}>
              {w}
              {hit ? <span style={{position: 'absolute', left: 0, right: 0, bottom: 8, height: 3, background: C.gold, transformOrigin: 'right', transform: `scaleX(${line})`}} /> : null}
            </span>
          );
        })}
      </div>
      {scene.en ? <div style={{fontFamily: 'NunitoZ', fontWeight: 600, fontSize: 32, color: '#DCE6F2', marginTop: 10, direction: 'ltr', opacity: ease(local, 14, 28)}}>{scene.en}</div> : null}
    </div>
  );
};

const HookText: React.FC<{text: string; local: number; frames: number}> = ({text, local, frames}) => {
  const inA = ease(local, 4, 18), out = 1 - ease(local, frames - 10, frames);
  return (
    <div style={{position: 'absolute', top: 200, left: 110, right: 220, textAlign: 'center', direction: 'rtl', opacity: inA * out, transform: `translateY(${(1 - inA) * 26}px)`,
      fontFamily: 'CairoZ', fontWeight: 800, fontSize: 78, lineHeight: 1.4, color: C.white, textShadow: '0 4px 18px rgba(0,0,0,.35)'}}>{text}</div>
  );
};

const SourcesCard: React.FC<{list: string[]; local: number}> = ({list, local}) => {
  const a = ease(local, 4, 18);
  return (
    <div style={{position: 'absolute', top: 300, left: 110, right: 110, padding: '44px 40px', borderRadius: 36, background: 'rgba(12,15,38,.72)', border: `2px solid ${C.gold}`,
      direction: 'rtl', textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 26}px)`}}>
      <div style={{fontFamily: 'CairoZ', fontWeight: 800, fontSize: 54, color: C.gold, marginBottom: 18}}>المصادر</div>
      {list.map((s, i) => <div key={i} style={{fontFamily: 'CairoZ', fontSize: 40, color: C.white, lineHeight: 1.7, opacity: ease(local, 10 + i * 5, 22 + i * 5)}}>{s}</div>)}
      <div style={{fontFamily: 'AmiriZ', fontSize: 64, color: C.white, marginTop: 24, opacity: ease(local, 30, 44)}}>آمِين</div>
    </div>
  );
};

const SceneView: React.FC<{scene: ZadScene; frames: number; sky: Sky}> = ({scene, frames, sky}) => {
  const local = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fadeIn = ease(local, 0, XFADE), fadeOut = 1 - ease(local, frames - XFADE, frames);
  const kind = scene.kind || 'dua';
  const pop = spring({frame: local - 24, fps, config: {damping: 9, mass: 0.6}});
  return (
    <AbsoluteFill style={{opacity: Math.min(fadeIn, fadeOut)}}>
      <Backdrop sky={sky} />
      {kind === 'dua' ? <DuaText scene={scene} local={local} frames={frames} /> : null}
      {kind === 'hook' ? <HookText text={scene.text || ''} local={local} frames={frames} /> : null}
      {kind === 'sources' ? <SourcesCard list={scene.sources || []} local={local} /> : null}
      {kind !== 'sources' ? (
        <div style={{position: 'absolute', left: W / 2 - 235, top: 830}}>
          <Person pose={scene.pose || 'raise_hands'} glow={!!scene.prophet} local={local} />
          {scene.prophet ? <div style={{position: 'absolute', top: -40, width: 470, textAlign: 'center', fontFamily: 'CairoZ', fontWeight: 700, fontSize: 40, color: C.white}}>{scene.prophet}</div> : null}
        </div>
      ) : null}
      {scene.symbol && kind !== 'sources' ? (
        <div style={{position: 'absolute', left: W / 2 + 150, top: 760, transform: `scale(${pop})`, filter: 'drop-shadow(0 0 18px rgba(224,191,91,.7))'}}><Symbol name={scene.symbol} /></div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Zad: React.FC<ZadProps> = ({job, frames, voice}) => {
  useFonts([['AmiriZ', 'AmiriRegular.ttf'], ['NunitoZ', 'Nunito.ttf'], ['CairoZ', 'Cairo.ttf']]);
  const starts: number[] = [];
  let t = 0;
  frames.forEach((f, i) => { starts.push(t); t += f - (i < frames.length - 1 ? XFADE : 0); });
  const skies: Sky[] = ['night', 'dawn', 'day'];
  return (
    <AbsoluteFill style={{background: C.night1}}>
      {job.scenes.map((sc, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={frames[i]}>
          <SceneView scene={sc} frames={frames[i]} sky={sc.sky || skies[Math.min(2, Math.floor((i / Math.max(1, job.scenes.length - 1)) * 3))]} />
        </Sequence>
      ))}
      {voice ? <Audio src={staticFile(voice)} /> : null}
      {/* توقيع زاد عند 78% بنقطة ذهبية */}
      <div style={{position: 'absolute', top: H * 0.78 - 36, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, direction: 'rtl'}}>
        <div style={{width: 16, height: 16, borderRadius: '50%', background: C.gold}} />
        <div style={{fontFamily: 'CairoZ', fontWeight: 800, fontSize: 52, color: C.cream}}>زاد</div>
      </div>
      {/* لوجو الصفحة: فوق اليمين، 150px، 48px من اليمين و110px من فوق، ثابت */}
      <Img src={staticFile('logos/zad.png')} style={{position: 'absolute', right: 48, top: 110, width: 150, height: 150, borderRadius: 24}} />
    </AbsoluteFill>
  );
};

export const zadDuration = (frames: number[]) => frames.reduce((a, b) => a + b, 0) - XFADE * Math.max(0, frames.length - 1);

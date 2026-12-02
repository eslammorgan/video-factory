import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

/* صفحة زاد — أدعية فقط. ستايل 29 (duaa.mp4) + القواعد العامة:
   طولي 1080×1920، 30fps، مشاهد 2–6 ث بتلاشي، لوجو الصفحة فوق اليمين، الدعاء مشكّل فوق (10–16%)،
   كلمات ذهبية وخط ذهبي قصير تحتها، ترجمة إنجليزية صغيرة، كل مشهد له مكان (مدينة بالليل، جنينة، أوضة نوم، أوضة صلاة، الجنة)،
   شخصيات من غير تفاصيل وش، الأنبياء سيلويت نور أبيض، شارات بأيقونة واسم مع الكلمات، توقيع «زاد» عند 78%. مفيش حركة كاميرا. */

const C = {night1: '#0C0F26', night2: '#25243D', sky: '#8FBCE4', grass: '#589E49', cream: '#E7DEC6', earth: '#806646', cloud: '#9BAEBF', gold: '#E0BF5B', white: '#F6F8F6'};
const INK = '#1B1D33', SKIN = '#C9A27C', RED = '#D9473F';
const W = 1080, H = 1920, GROUND = 1500;
export const XFADE = 15;

export type Setting = 'city' | 'garden' | 'bedroom' | 'room' | 'paradise' | 'open';
export type Pose = 'dua' | 'standing' | 'watering' | 'sujood' | 'sitting' | 'sleeping' | 'walking';
export type Badge = {icon: string; label: string};
export type ZadScene = {
  kind?: 'dua' | 'hook' | 'sources';
  dua?: string; keywords?: string[]; keyword?: string; en?: string; source?: string; text?: string;
  setting?: Setting; person?: 'man' | 'woman' | 'elder_woman' | 'family'; pose?: Pose;
  badges?: Badge[]; effect?: 'heart_glow' | 'dome' | 'season' | 'sparkles' | 'flowers';
  prophet?: string; sources?: string[]; seconds?: number; say?: string;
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
const strip = (x: string) => x.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/* ================= الأماكن ================= */
const Stars: React.FC<{n?: number; top?: number; bottom?: number; dim?: number}> = ({n = 60, top = 0, bottom = GROUND - 120, dim = 1}) => {
  const f = useCurrentFrame();
  return <>{Array.from({length: n}).map((_, i) => {
    const x = (i * 263 + 37) % W, y = top + ((i * 149) % (bottom - top)), r = 1.4 + (i % 3) * 0.9;
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: C.white, opacity: dim * (0.35 + 0.65 * Math.abs(Math.sin(f / 15 + i * 1.7)))}} />;
  })}</>;
};
const Moon: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 46}) => (
  <div style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', boxShadow: `-${r * 0.45}px ${r * 0.15}px 0 0 ${C.cream}`, filter: 'drop-shadow(0 0 12px rgba(231,222,198,.5))'}} />
);
const Sun: React.FC<{x: number; y: number}> = ({x, y}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 120, height: 120, borderRadius: '50%', background: '#F6DA6E', boxShadow: '0 0 80px 30px rgba(246,218,110,.45)'}} />
);

const CityNight: React.FC = () => {
  const blds = [[0, 140, 110], [100, 210, 90], [180, 120, 130], [300, 260, 80], [370, 170, 120], [480, 230, 95], [570, 150, 140], [700, 280, 85], [780, 190, 110], [880, 240, 100], [970, 160, 120]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.night1} 0%, ${C.night2} 70%, #34335A 100%)`}} />
      <Stars />
      <Moon x={800} y={600} />
      {blds.map(([x, h, w], i) => <div key={i} style={{position: 'absolute', left: x, top: GROUND - h, width: w, height: h, background: '#1A1C3A', borderRadius: '6px 6px 0 0'}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: GROUND, bottom: 0, background: '#121430'}} />
    </AbsoluteFill>
  );
};
const Garden: React.FC<{grow: boolean}> = ({grow}) => {
  const f = useCurrentFrame();
  const cols = ['#F28AA6', '#F6C445', '#FFFFFF', '#F59A57', '#F28AA6', '#F6C445', '#FFFFFF', '#F59A57'];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, #7FB2E0 0%, ${C.sky} 30%, #F4E7CB 70%, #F7EBD2 100%)`}} />
      <Sun x={820} y={560} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <path d={`M0 ${GROUND - 40} Q 300 ${GROUND - 110} 620 ${GROUND - 60} T ${W} ${GROUND - 70} V ${H} H 0 Z`} fill="#8CCB6E" />
        <rect x={0} y={GROUND + 10} width={W} height={H} fill={C.grass} />
      </svg>
      {cols.map((c, i) => {
        const g = grow ? ease(f, 20 + i * 6, 32 + i * 6) : 1;
        const x = 470 + i * 62, h = 70 + (i % 3) * 18;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: GROUND - h + 6, transformOrigin: 'bottom', transform: `scaleY(${g})`}}>
            <div style={{width: 6, height: h, background: '#4C8F3D', margin: '0 auto'}} />
            <div style={{position: 'absolute', top: -18, left: -15, width: 36, height: 36, borderRadius: '50%', background: c, boxShadow: `0 0 0 6px ${c}55`, transform: `scale(${g})`}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const Room: React.FC<{season: boolean}> = ({season}) => {
  const f = useCurrentFrame();
  const t = season ? ease(f, 30, 80) : 0;
  const tree = interpolate(t, [0, 1], [0, 1]);
  const col = tree < 0.5 ? C.grass : '#E59A3C';
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, #EFE3C9 0%, ${C.cream} 100%)`}} />
      <div style={{position: 'absolute', left: 640, top: 640, width: 330, height: 420, background: C.sky, border: `16px solid ${C.earth}`, borderRadius: 6, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 70, top: 60, width: 160, height: 160, borderRadius: '50%', background: col, transition: 'none', opacity: 0.9}} />
        <div style={{position: 'absolute', left: 145, top: 200, width: 12, height: 160, background: C.earth}} />
        <div style={{position: 'absolute', left: 134, top: 0, width: 8, height: '100%', background: C.earth}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: GROUND, bottom: 0, background: C.earth}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: GROUND - 6, height: 12, background: '#6A5338'}} />
    </AbsoluteFill>
  );
};
const Bedroom: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.night2} 0%, #2C2A4A 100%)`}} />
    <div style={{position: 'absolute', left: 690, top: 640, width: 300, height: 360, background: C.night1, border: `14px solid ${C.earth}`, borderRadius: 6, overflow: 'hidden'}}>
      <Stars n={14} top={10} bottom={280} />
      <Moon x={140} y={40} r={30} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: GROUND, bottom: 0, background: '#191934'}} />
  </AbsoluteFill>
);
const Paradise: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, #F7E6B8 0%, #F3EBD9 45%, ${C.sky} 100%)`}} />
      <div style={{position: 'absolute', left: W / 2 - 330, top: 740, width: 660, height: 120, borderRadius: '50%', background: '#FFFFFF', opacity: 0.9, filter: 'blur(4px)'}} />
      <svg viewBox="0 0 300 160" width={480} height={256} style={{position: 'absolute', left: W / 2 - 240, top: 560, opacity: ease(f, 6, 30), filter: 'drop-shadow(0 0 30px rgba(246,218,110,.8))'}}>
        <rect x={60} y={70} width={180} height={80} fill="#F3E2B0" /><path d="M150 18 a46 46 0 0 1 46 52 h-92 a46 46 0 0 1 46 -52z" fill={C.gold} />
        <rect x={30} y={40} width={22} height={110} fill="#EAD49A" /><rect x={248} y={40} width={22} height={110} fill="#EAD49A" />
        <path d="M41 20 l11 20 h-22z M259 20 l11 20 h-22z" fill={C.gold} /><path d="M135 150 v-40 a15 15 0 0 1 30 0 v40z" fill={C.gold} />
      </svg>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><rect x={0} y={GROUND} width={W} height={H} fill="#7FB46A" /></svg>
    </AbsoluteFill>
  );
};
const Open: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.night1} 0%, #4A4870 60%, #E6B98C 100%)`}} />
    <Stars n={40} dim={0.6} />
    <div style={{position: 'absolute', left: 0, right: 0, top: GROUND, bottom: 0, background: '#2F5B2A'}} />
  </AbsoluteFill>
);

/* ================= الشخصيات (من غير أي تفاصيل وش) ================= */
type PersonP = {kind: 'man' | 'woman' | 'elder_woman'; pose: Pose; glow?: boolean; local: number; scale?: number};
const Person: React.FC<PersonP> = ({kind, pose, glow, local, scale = 1.5}) => {
  const f = useCurrentFrame();
  const draw = ease(local, 2, 20), fill = ease(local, 10, 24);
  const robe = glow ? '#FFFFFF' : kind === 'man' ? '#E9EEF2' : kind === 'elder_woman' ? C.cloud : '#4B6488';
  const head = glow ? '#FFFFFF' : kind === 'man' ? '#FFFFFF' : C.cream;
  const skin = glow ? '#FFFFFF' : SKIN;
  const line = glow ? '#FFFFFF' : INK;
  const sw = glow ? 0 : 4;
  const st = {stroke: line, strokeWidth: sw, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw};
  const bob = pose === 'walking' ? Math.abs(Math.sin(f / 5)) * -6 : Math.sin(f / 18) * 2;
  const g = glow ? {filter: 'drop-shadow(0 0 22px #fff) drop-shadow(0 0 50px rgba(255,255,255,.8))'} : {};
  if (pose === 'sujood') {
    return (
      <svg viewBox="0 0 300 140" width={300 * 1.6 * scale} height={140 * 1.6 * scale} style={{overflow: 'visible', ...g}}>
        <rect x={20} y={118} width={260} height={14} rx={4} fill={C.grass} opacity={fill} />
        <path d="M60 118 Q 70 50 150 46 Q 210 46 225 92 L 240 118 Z" fill={robe} fillOpacity={fill} {...st} />
        <circle cx={238} cy={100} r={22} fill={head} fillOpacity={fill} {...st} />
        <circle cx={246} cy={106} r={14} fill={skin} fillOpacity={fill} />
        <ellipse cx={52} cy={120} rx={14} ry={6} fill={INK} opacity={fill} />
      </svg>
    );
  }
  if (pose === 'sleeping') {
    return (
      <svg viewBox="0 0 340 150" width={340 * 1.7 * scale} height={150 * 1.7 * scale} style={{overflow: 'visible'}}>
        <rect x={10} y={80} width={320} height={40} rx={8} fill={C.earth} opacity={fill} />
        <rect x={10} y={40} width={22} height={90} rx={6} fill="#6A5338" opacity={fill} /><rect x={308} y={60} width={22} height={70} rx={6} fill="#6A5338" opacity={fill} />
        <ellipse cx={70} cy={74} rx={42} ry={18} fill="#FFFFFF" opacity={fill} />
        <circle cx={70} cy={60} r={22} fill={C.cream} fillOpacity={fill} {...st} /><circle cx={76} cy={62} r={14} fill={skin} opacity={fill} />
        <path d="M96 56 Q 200 30 300 60 L 300 84 L 96 84 Z" fill="#8C7BC2" fillOpacity={fill} {...st} />
        <text x={130} y={30 + Math.sin(f / 12) * 4} fontSize={22} fill={C.cream} opacity={0.6 * fill} fontFamily="NunitoZ">z z</text>
      </svg>
    );
  }
  // واقف / دعاء / سقي / مشي — بروفايل جانبي باصص يمين
  const lift = Math.sin(f / 14) * 3;
  let arm: React.ReactNode;
  if (pose === 'dua') arm = <><path d={`M112 108 Q 128 140 142 ${120 - lift}`} stroke={robe} strokeWidth={20} fill="none" strokeLinecap="round" /><path d={`M138 ${118 - lift} q 10 -22 4 -30`} stroke={skin} strokeWidth={13} fill="none" strokeLinecap="round" /></>;
  else if (pose === 'watering') arm = <><path d="M112 108 Q 140 130 165 128" stroke={robe} strokeWidth={20} fill="none" strokeLinecap="round" />
    <path d="M160 116 h34 v22 h-34 z M194 120 l34 -10" fill="#3D6FD0" stroke="#2B54A8" strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={228 + i * 3} cy={112 + ((f * 5 + i * 22) % 80)} r={3} fill="#A7D8F5" />)}</>;
  else arm = <path d="M112 108 Q 120 160 118 196" stroke={robe} strokeWidth={20} fill="none" strokeLinecap="round" />;
  const step = pose === 'walking' ? Math.sin(f / 5) * 10 : 0;
  return (
    <svg viewBox="0 0 260 320" width={260 * 1.55 * scale} height={320 * 1.55 * scale} style={{overflow: 'visible', ...g}}>
      <g transform={`translate(0 ${bob})`}>
        <ellipse cx={100 - step} cy={306} rx={16} ry={7} fill={INK} opacity={fill} /><ellipse cx={122 + step} cy={306} rx={16} ry={7} fill={INK} opacity={fill} />
        <path d="M84 96 Q 108 84 128 100 L 140 300 Q 108 310 74 300 Z" fill={robe} fillOpacity={fill} {...st} />
        {!glow && kind !== 'man' ? <path d="M78 52 Q 82 18 112 18 Q 142 20 140 58 L 136 104 Q 106 112 80 104 Z" fill={head} fillOpacity={fill} {...st} /> : null}
        <circle cx={112} cy={56} r={30} fill={kind === 'man' || glow ? skin : skin} fillOpacity={fill} {...st} />
        {!glow && kind === 'man' ? <path d="M84 46 Q 112 14 140 46 Z" fill={head} fillOpacity={fill} {...st} /> : null}
        {!glow && kind === 'man' ? <path d="M96 70 Q 120 96 140 66 Q 138 84 120 92 Q 104 92 96 70 Z" fill="#3B2E24" opacity={fill} /> : null}
        {arm}
      </g>
    </svg>
  );
};

/* ================= تأثيرات ================= */
const HeartGlow: React.FC<{x: number; y: number}> = ({x, y}) => {
  const f = useCurrentFrame();
  const a = ease(f, 26, 40), p = 1 + Math.sin(f / 6) * 0.06;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `scale(${p * a})`}}>
      <div style={{position: 'absolute', left: -70, top: -70, width: 240, height: 240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(217,71,63,.55), rgba(217,71,63,0) 70%)'}} />
      <svg viewBox="0 0 100 90" width={100} height={90}><path d="M50 85 C 10 55 5 25 28 15 C 42 9 50 20 50 28 C 50 20 58 9 72 15 C 95 25 90 55 50 85 Z" fill={RED} /></svg>
    </div>
  );
};
const Sparkles: React.FC<{cx: number; cy: number}> = ({cx, cy}) => {
  const f = useCurrentFrame();
  return <>{Array.from({length: 14}).map((_, i) => {
    const ang = i * 2.4 + f / 30, r = 80 + ((f * 2 + i * 23) % 140);
    const o = Math.max(0, 1 - r / 220) * ease(f, 20, 30);
    return <div key={i} style={{position: 'absolute', left: cx + Math.cos(ang) * r, top: cy + Math.sin(ang) * r * 0.8 - (f % 60), width: 7, height: 7, borderRadius: '50%', background: '#FFF4C2', opacity: o, boxShadow: '0 0 8px #FFF4C2'}} />;
  })}</>;
};
const Dome: React.FC<{cx: number}> = ({cx}) => {
  const f = useCurrentFrame();
  const a = ease(f, 20, 40);
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    <path d={`M ${cx - 330} ${GROUND} A 330 300 0 0 1 ${cx + 330} ${GROUND}`} fill="rgba(231,222,198,.10)" stroke={C.cream} strokeWidth={4} strokeDasharray="10 14" opacity={a} strokeDashoffset={-f} />
  </svg>;
};

/* ================= النص ================= */
const ICONS: Record<string, React.ReactNode> = {
  heart: <path d="M50 82 C 14 56 10 28 30 19 C 42 14 50 23 50 30 C 50 23 58 14 70 19 C 90 28 86 56 50 82 Z M40 44 l8 8 l14 -16" fill={RED} stroke="#fff" strokeWidth={5} />,
  leaf: <path d="M22 78 Q 20 26 78 20 Q 82 74 22 78 Z M24 76 L 70 30" fill="#3F8F3A" stroke="#245F20" strokeWidth={4} />,
  sun: <g><circle cx={50} cy={50} r={20} fill="#F6C445" />{Array.from({length: 8}).map((_, i) => <rect key={i} x={47} y={8} width={6} height={14} rx={3} fill="#F6C445" transform={`rotate(${i * 45} 50 50)`} />)}</g>,
  star: <path d="M50 12 L61 40 L90 40 L66 58 L75 86 L50 69 L25 86 L34 58 L10 40 L39 40 Z" fill={C.gold} />,
  moon: <path d="M62 14 A 36 36 0 1 0 62 86 A 28 28 0 1 1 62 14 Z" fill={C.gold} />,
  house: <path d="M50 14 L88 46 H76 V 86 H24 V 46 H12 Z" fill={C.earth} />,
  book: <g><path d="M50 26 Q 30 16 12 22 V 78 Q 30 72 50 80 Z" fill={C.earth} /><path d="M50 26 Q 70 16 88 22 V 78 Q 70 72 50 80 Z" fill="#A08060" /></g>,
  hands: <g fill={SKIN}><path d="M32 84 Q 22 50 32 24 Q 40 20 42 30 L 46 62 Z" /><path d="M68 84 Q 78 50 68 24 Q 60 20 58 30 L 54 62 Z" /></g>,
  light: <g><circle cx={50} cy={50} r={18} fill={C.gold} /><circle cx={50} cy={50} r={34} fill="none" stroke={C.gold} strokeWidth={4} opacity={0.6} /></g>,
  drop: <path d="M50 12 C 70 40 80 54 80 64 A 30 30 0 0 1 20 64 C 20 54 30 40 50 12 Z" fill="#4C9BD6" />,
  money: <g><rect x={14} y={30} width={72} height={42} rx={6} fill="#4E9A49" /><circle cx={50} cy={51} r={11} fill="#CDE8B8" /></g>,
  shield: <path d="M50 12 L84 24 V 50 Q 84 76 50 90 Q 16 76 16 50 V 24 Z" fill={C.cloud} stroke={INK} strokeWidth={4} />,
  plane: <path d="M12 56 L88 32 L70 52 L88 72 Z" fill={C.cloud} />,
  palace: <g><rect x={24} y={44} width={52} height={40} fill="#EAD49A" /><path d="M50 16 a20 20 0 0 1 20 28 h-40 a20 20 0 0 1 20 -28z" fill={C.gold} /></g>,
};
const BadgeRow: React.FC<{badges: Badge[]}> = ({badges}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top: 650, left: 40, right: 40, display: 'flex', justifyContent: 'flex-start', gap: 50, direction: 'rtl'}}>
      {badges.slice(0, 4).map((b, i) => {
        const p = spring({frame: f - 22 - i * 14, fps, config: {damping: 9, mass: 0.6}});
        return (
          <div key={i} style={{textAlign: 'center', transform: `scale(${p})`, width: 170}}>
            <div style={{width: 140, height: 140, margin: '0 auto', borderRadius: '50%', background: '#FFFDF6', border: `6px solid ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 18px rgba(0,0,0,.25)'}}>
              <svg viewBox="0 0 100 100" width={96} height={96}>{ICONS[b.icon] || ICONS.star}</svg>
            </div>
            <div style={{fontFamily: 'CairoZ', fontWeight: 900, fontSize: 40, color: C.white, marginTop: 8, WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill'}}>{b.label}</div>
          </div>
        );
      })}
    </div>
  );
};

const TopText: React.FC<{scene: ZadScene; local: number; frames: number; band: 'solid' | 'soft'}> = ({scene, local, frames, band}) => {
  const inA = ease(local, 4, 18), out = 1 - ease(local, frames - 10, frames);
  const kws = (scene.keywords || (scene.keyword ? [scene.keyword] : [])).filter(Boolean);
  const words = (scene.kind === 'hook' ? scene.text || '' : scene.dua || '').split(/\s+/).filter(Boolean);
  const len = words.join(' ').length;
  const size = scene.kind === 'hook' ? (len < 26 ? 96 : 80) : len < 22 ? 112 : len < 34 ? 96 : len < 48 ? 82 : 70;
  return (
    <>
      {band === 'solid' ? <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 520, background: '#1E1B2E'}} />
        : <div style={{position: 'absolute', left: -120, right: -120, top: -260, height: 760, background: 'radial-gradient(ellipse at 50% 60%, rgba(18,16,40,.62) 0%, rgba(18,16,40,.35) 45%, rgba(18,16,40,0) 72%)'}} />}
      <div style={{position: 'absolute', top: 205, left: 90, right: 200, textAlign: 'center', direction: 'rtl', opacity: inA * out, transform: `translateY(${(1 - inA) * 26}px)`}}>
        <div style={{fontFamily: scene.kind === 'hook' ? 'CairoZ' : 'AmiriZ', fontWeight: scene.kind === 'hook' ? 800 : 400, fontSize: size, lineHeight: 1.45, color: C.white, textShadow: '0 3px 14px rgba(0,0,0,.45)'}}>
          {words.map((w, i) => <span key={i} style={{display: 'inline-block', margin: '0 9px', color: kws.some((k) => strip(w).includes(strip(k))) ? C.gold : C.white}}>{w}</span>)}
        </div>
        {kws.length ? <div style={{width: 120, height: 3, margin: '6px auto 0', background: C.gold, transform: `scaleX(${ease(local, 16, 30)})`}} /> : null}
        {scene.en ? <div style={{fontFamily: 'NunitoZ', fontWeight: 600, fontSize: 36, color: '#E6ECF4', marginTop: 12, direction: 'ltr', opacity: ease(local, 12, 24)}}>{scene.en}</div> : null}
      </div>
    </>
  );
};

const SourcesCard: React.FC<{list: string[]; local: number}> = ({list, local}) => {
  const a = ease(local, 4, 18);
  return (
    <div style={{position: 'absolute', top: 640, left: 100, right: 100, padding: '44px 40px', borderRadius: 36, background: 'rgba(12,15,38,.78)', border: `3px solid ${C.gold}`, direction: 'rtl', textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 26}px)`}}>
      <div style={{fontFamily: 'CairoZ', fontWeight: 800, fontSize: 56, color: C.gold, marginBottom: 18}}>المصادر</div>
      {list.map((s, i) => <div key={i} style={{fontFamily: 'CairoZ', fontSize: 42, color: C.white, lineHeight: 1.7, opacity: ease(local, 10 + i * 5, 22 + i * 5)}}>{s}</div>)}
      <div style={{fontFamily: 'AmiriZ', fontSize: 70, color: C.white, marginTop: 20, opacity: ease(local, 30, 44)}}>آمِين</div>
    </div>
  );
};

const SceneView: React.FC<{scene: ZadScene; frames: number}> = ({scene, frames}) => {
  const local = useCurrentFrame();
  const kind = scene.kind || 'dua';
  const setting: Setting = scene.setting || (kind === 'sources' ? 'paradise' : 'city');
  const fade = Math.min(ease(local, 0, XFADE), 1 - ease(local, frames - XFADE, frames));
  const pose: Pose = scene.pose || (setting === 'garden' ? 'watering' : setting === 'bedroom' ? 'sleeping' : setting === 'room' ? 'sujood' : setting === 'paradise' ? 'walking' : 'dua');
  const who = scene.person || (pose === 'watering' || pose === 'sleeping' ? 'woman' : 'man');
  const glow = !!scene.prophet;
  const band = setting === 'room' || setting === 'bedroom' ? 'solid' : 'soft';
  const BG = {city: <CityNight />, garden: <Garden grow={scene.effect === 'flowers' || setting === 'garden'} />, bedroom: <Bedroom />, room: <Room season={scene.effect === 'season'} />, paradise: <Paradise />, open: <Open />}[setting];
  const personTop = pose === 'sujood' ? GROUND - 330 : pose === 'sleeping' ? GROUND - 390 : GROUND - 744;
  const personLeft = pose === 'sleeping' ? 30 : pose === 'sujood' ? 150 : setting === 'garden' ? 60 : W / 2 - 300;
  return (
    <AbsoluteFill style={{opacity: fade}}>
      {BG}
      {setting === 'city' ? <div style={{position: 'absolute', left: W / 2 - 260, top: GROUND - 10, width: 340, height: 22, borderRadius: 4, background: C.grass}} /> : null}
      {scene.effect === 'dome' ? <Dome cx={410} /> : null}
      {kind !== 'sources' ? (
        who === 'family' ? (
          <div style={{position: 'absolute', left: 40, top: GROUND - 640, display: 'flex', gap: 0}}>
            {(['man', 'elder_woman', 'woman', 'man'] as const).map((k, i) => <Person key={i} kind={k} pose="walking" local={local - i * 3} scale={i === 3 ? 0.9 : 1.2} />)}
          </div>
        ) : (
          <div style={{position: 'absolute', left: personLeft, top: personTop}}>
            <Person kind={who as any} pose={pose} glow={glow} local={local} />
            {glow ? <div style={{position: 'absolute', top: -50, width: 403, textAlign: 'center', fontFamily: 'CairoZ', fontWeight: 800, fontSize: 42, color: C.white, textShadow: '0 0 12px rgba(255,255,255,.8)'}}>{scene.prophet}</div> : null}
          </div>
        )
      ) : null}
      {scene.effect === 'heart_glow' ? <HeartGlow x={W / 2 + 40} y={GROUND - 980} /> : null}
      {scene.effect === 'heart_glow' || scene.effect === 'sparkles' || glow ? <Sparkles cx={W / 2} cy={GROUND - 500} /> : null}
      {scene.badges && scene.badges.length ? <BadgeRow badges={scene.badges} /> : null}
      {kind === 'sources' ? <SourcesCard list={scene.sources || []} local={local} /> : <TopText scene={scene} local={local} frames={frames} band={band} />}
    </AbsoluteFill>
  );
};

export const Zad: React.FC<ZadProps> = ({job, frames, voice}) => {
  useFonts([['AmiriZ', 'AmiriRegular.ttf'], ['NunitoZ', 'Nunito.ttf'], ['CairoZ', 'Cairo.ttf']]);
  const starts: number[] = []; let t = 0;
  frames.forEach((f, i) => { starts.push(t); t += f - (i < frames.length - 1 ? XFADE : 0); });
  return (
    <AbsoluteFill style={{background: C.night1}}>
      {job.scenes.map((sc, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={frames[i]}>
          <SceneView scene={sc} frames={frames[i]} />
        </Sequence>
      ))}
      {voice ? <Audio src={staticFile(voice)} /> : null}
      {/* توقيع زاد عند 78% بنقطة ذهبية */}
      <div style={{position: 'absolute', top: H * 0.78 - 30, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, direction: 'rtl'}}>
        <div style={{width: 14, height: 14, borderRadius: '50%', background: C.gold}} />
        <div style={{fontFamily: 'CairoZ', fontWeight: 700, fontSize: 44, color: C.cream}}>زاد</div>
      </div>
      {/* لوجو الصفحة من غير خلفية: فوق اليمين، 150px، 48px من اليمين و110px من فوق */}
      <Img src={staticFile('logos/zad.png')} style={{position: 'absolute', right: 48, top: 110, width: 150, height: 150, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.4))'}} />
    </AbsoluteFill>
  );
};
export const zadDuration = (frames: number[]) => frames.reduce((a, b) => a + b, 0) - XFADE * Math.max(0, frames.length - 1);

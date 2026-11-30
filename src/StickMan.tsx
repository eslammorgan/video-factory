import React from 'react';
import {useCurrentFrame} from 'remotion';

// A presenter stick figure drawn in SVG. It talks (mouth moves while `talking`),
// breathes, blinks and changes pose per scene.
export type Pose = 'point' | 'explain' | 'think' | 'shrug' | 'cheer' | 'warn';

type Props = {pose: Pose; color: string; skin: string; accent: string; talking: boolean; size: number; local: number};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// arm angles in degrees (0 = straight down, positive = towards the image on the right)
const POSES: Record<Pose, {l: [number, number]; r: [number, number]}> = {
  point:   {l: [20, 10],   r: [125, 115]},
  explain: {l: [55, 95],   r: [70, 110]},
  think:   {l: [25, 15],   r: [150, 165]},
  shrug:   {l: [110, 160], r: [110, 160]},
  cheer:   {l: [160, 170], r: [160, 170]},
  warn:    {l: [20, 10],   r: [175, 180]},
};

export const StickMan: React.FC<Props> = ({pose, color, skin, accent, talking, size, local}) => {
  const frame = useCurrentFrame();
  const p = POSES[pose] || POSES.explain;
  const enter = Math.min(1, local / 8);                     // arms swing into the pose
  const wave = Math.sin(frame / 5) * (pose === 'explain' || pose === 'cheer' ? 10 : 4);
  const breathe = Math.sin(frame / 14) * 3;
  const mouth = talking ? 4 + Math.abs(Math.sin(frame / 2.3)) * 12 : 3;
  const blink = frame % 90 < 4 ? 1 : 8;

  const arm = (x: number, y: number, a1: number, a2: number, side: 1 | -1) => {
    const r1 = ((lerp(10, a1, enter) + wave * 0.6) * Math.PI) / 180;
    const r2 = ((lerp(10, a2, enter) + wave) * Math.PI) / 180;
    const ex = x + side * Math.sin(r1) * 70, ey = y + Math.cos(r1) * 70;
    const hx = ex + side * Math.sin(r2) * 65, hy = ey + Math.cos(r2) * 65;
    return (
      <g>
        <path d={`M${x} ${y} L${ex} ${ey} L${hx} ${hy}`} stroke={color} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hx} cy={hy} r={11} fill={skin} stroke={color} strokeWidth={5} />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 300 460" width={size} height={size * 460 / 300} style={{overflow: 'visible'}}>
      <ellipse cx={150} cy={448} rx={80} ry={10} fill="rgba(0,0,0,.18)" />
      <g transform={`translate(0 ${breathe})`}>
        {/* legs */}
        <path d="M150 300 L115 440 M150 300 L185 440" stroke={color} strokeWidth={15} strokeLinecap="round" fill="none" />
        {/* body */}
        <path d="M150 165 L150 305" stroke={color} strokeWidth={16} strokeLinecap="round" />
        {/* tie / badge in the page accent */}
        <path d="M150 175 l-10 18 l10 45 l10 -45z" fill={accent} />
        {arm(150, 185, p.l[0], p.l[1], -1)}
        {arm(150, 185, p.r[0], p.r[1], 1)}
        {/* head */}
        <circle cx={150} cy={105} r={62} fill={skin} stroke={color} strokeWidth={9} />
        <ellipse cx={128} cy={96} rx={7} ry={blink} fill={color} />
        <ellipse cx={172} cy={96} rx={7} ry={blink} fill={color} />
        {pose === 'think' ? <path d="M120 72 q10 -8 20 0" stroke={color} strokeWidth={5} fill="none" /> : null}
        {pose === 'warn' || pose === 'shrug'
          ? <path d={`M130 ${138 + mouth / 3} q20 ${-mouth} 40 0`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
          : <ellipse cx={150} cy={134} rx={16} ry={mouth} fill={color} />}
      </g>
    </svg>
  );
};

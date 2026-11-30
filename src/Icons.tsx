import React from 'react';

// Hand-drawn SVG icons (viewBox 0 0 200 200). `c` = main color, `a` = accent color.
// Add new icons here; job files refer to them by name.
type P = {c: string; a: string};
const ICONS: Record<string, (p: P) => React.ReactNode> = {
  crescent: ({c, a}) => (<><path d="M120 30a72 72 0 1 0 36 132a60 60 0 1 1-36-132z" fill={a} /><path d="M150 60l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z" fill={c} /></>),
  star: ({a}) => <path d="M100 20l22 48 52 6-39 35 11 52-46-27-46 27 11-52-39-35 52-6z" fill={a} />,
  book: ({c, a}) => (<><path d="M100 60C80 45 45 45 20 55v100c25-10 60-10 80 5z" fill={c} /><path d="M100 60c20-15 55-15 80-5v100c-25-10-60-10-80 5z" fill={a} /></>),
  palm: ({c, a}) => (<><path d="M0 170q50-30 100-10t100-5v45H0z" fill={a} /><path d="M98 165c3-40 5-70 2-90" stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M100 75c-25-20-50-18-65-2 25-6 45-3 65 2zm0 0c25-20 50-18 65-2-25-6-45-3-65 2zm0 0c-15-25-30-33-48-33 25 8 37 18 48 33zm0 0c15-25 30-33 48-33-25 8-37 18-48 33z" fill={c} /></>),
  orbit: ({c, a}) => (<><circle cx={100} cy={100} r={45} fill={a} /><ellipse cx={100} cy={100} rx={90} ry={24} fill="none" stroke={c} strokeWidth={6} transform="rotate(-15 100 100)" /></>),
  planet: ({c, a}) => (<><circle cx={100} cy={100} r={50} fill={a} /><ellipse cx={100} cy={100} rx={92} ry={22} fill="none" stroke={c} strokeWidth={7} transform="rotate(-20 100 100)" /></>),
  rocket: ({c, a}) => (<><path d="M100 15c30 25 40 60 30 110H70c-10-50 0-85 30-110z" fill={c} /><circle cx={100} cy={70} r={14} fill={a} /><path d="M70 110l-25 35 30-5zM130 110l25 35-30-5z" fill={a} /><path d="M85 130h30l-15 45z" fill="#ff8a3d" /></>),
  earth: ({c, a}) => (<><circle cx={100} cy={100} r={75} fill={a} /><path d="M60 60c20 0 25 20 45 15s20 25 0 30-10 30-35 25-25-50-10-70zm70 50c15-5 25 10 20 25s-25 10-20-25z" fill={c} /></>),
  house: ({c, a}) => (<><path d="M100 20l80 70h-22v90H42V90H20z" fill={c} /><rect x={82} y={120} width={36} height={60} fill={a} /></>),
  wrench: ({c}) => (<g transform="rotate(-45 100 100)"><rect x={88} y={70} width={24} height={115} rx={10} fill={c} /><path d="M70 40a35 35 0 1 0 60 0v30H70z" fill={c} /></g>),
  hammer: ({c, a}) => (<g transform="rotate(-35 100 100)"><rect x={92} y={60} width={16} height={125} rx={6} fill={a} /><rect x={55} y={30} width={90} height={38} rx={8} fill={c} /></g>),
  hand: ({c}) => (<g fill={c}><rect x={55} y={90} width={95} height={90} rx={30} /><rect x={55} y={35} width={20} height={80} rx={10} /><rect x={80} y={22} width={20} height={85} rx={10} /><rect x={105} y={25} width={20} height={85} rx={10} /><rect x={130} y={40} width={20} height={70} rx={10} /><rect x={20} y={95} width={60} height={22} rx={11} transform="rotate(35 50 106)" /></g>),
  car: ({c, a}) => (<><path d="M25 115l20-40q5-10 18-10h74q13 0 18 10l20 40q10 3 10 13v27H15v-27q0-10 10-13z" fill={c} /><path d="M45 112l13-32h84l13 32z" fill={a} /><circle cx={55} cy={130} r={10} fill={a} /><circle cx={145} cy={130} r={10} fill={a} /></>),
  engine: ({c, a}) => (<><rect x={40} y={70} width={120} height={80} rx={8} fill={c} /><rect x={60} y={45} width={80} height={25} fill={c} /><rect x={20} y={95} width={20} height={30} fill={c} /><rect x={160} y={90} width={25} height={40} fill={c} /><circle cx={100} cy={110} r={20} fill={a} /></>),
  oil: ({c, a}) => (<><path d="M100 30c30 45 45 70 45 95a45 45 0 0 1-90 0c0-25 15-50 45-95z" fill={a} /><path d="M80 120a20 20 0 0 0 20 20" stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" /></>),
  gear: ({c, a}) => (<g transform="translate(100 100)"><path d="M-11-75h22l4 17a60 60 0 0 1 15 6l15-9 15 15-9 15a60 60 0 0 1 6 15l17 4v22l-17 4a60 60 0 0 1-6 15l9 15-15 15-15-9a60 60 0 0 1-15 6l-4 17h-22l-4-17a60 60 0 0 1-15-6l-15 9-15-15 9-15a60 60 0 0 1-6-15l-17-4v-22l17-4a60 60 0 0 1 6-15l-9-15 15-15 15 9a60 60 0 0 1 15-6z" fill={c} /><circle r={28} fill={a} /></g>),
  bulb: ({c, a}) => (<><path d="M100 20a55 55 0 0 0-30 100v20h60v-20a55 55 0 0 0-30-100z" fill={a} /><rect x={72} y={148} width={56} height={12} rx={4} fill={c} /><rect x={78} y={165} width={44} height={12} rx={4} fill={c} /></>),
  bolt: ({a}) => <path d="M115 15L45 115h45l-15 70 80-105h-48z" fill={a} />,
  drop: ({a}) => <path d="M100 20c35 50 55 80 55 105a55 55 0 0 1-110 0c0-25 20-55 55-105z" fill={a} />,
  fridge: ({c, a}) => (<><rect x={50} y={15} width={100} height={170} rx={12} fill={c} /><path d="M50 80h100" stroke={a} strokeWidth={6} /><rect x={130} y={35} width={8} height={30} rx={4} fill={a} /><rect x={130} y={95} width={8} height={40} rx={4} fill={a} /></>),
  snow: ({a}) => (<g stroke={a} strokeWidth={10} strokeLinecap="round"><path d="M100 20v160M30 60l140 80M30 140l140-80" /></g>),
  fire: ({a}) => <path d="M100 15c10 40 55 55 55 105a55 55 0 0 1-110 0c0-30 20-40 25-65 15 15 20 25 20 40 15-20 15-50 10-80z" fill={a} />,
  building: ({c, a}) => (<><rect x={45} y={30} width={110} height={155} fill={c} />{[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((k) => <rect key={`${r}${k}`} x={58 + k * 33} y={45 + r * 26} width={20} height={16} fill={a} />))}</>),
  arch: ({c, a}) => (<g fill="none" stroke={c} strokeWidth={10} strokeLinejoin="round"><path d="M30 180V95a70 70 0 0 1 140 0v85" /><path d="M65 180V105a35 35 0 0 1 70 0v75" stroke={a} /><path d="M15 180h170" /></g>),
  pyramid: ({c, a}) => (<><path d="M100 30l85 140H15z" fill={c} /><path d="M100 30l85 140h-85z" fill={a} opacity={0.6} /></>),
  question: ({a}) => <text x={100} y={160} fontSize={170} textAnchor="middle" fill={a} fontFamily="Changa" fontWeight={800}>؟</text>,
  check: ({a}) => <path d="M40 105l40 40 80-85" stroke={a} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  warning: ({c, a}) => (<><path d="M100 20l85 150H15z" fill={a} /><rect x={92} y={70} width={16} height={55} rx={6} fill={c} /><circle cx={100} cy={145} r={10} fill={c} /></>),
  clock: ({c, a}) => (<><circle cx={100} cy={100} r={78} fill={a} /><path d="M100 50v50l35 22" stroke={c} strokeWidth={12} fill="none" strokeLinecap="round" /></>),
  mosque: ({c, a}) => (<><path d="M100 40c-35 15-50 40-50 70h100c0-30-15-55-50-70z" fill={a} /><rect x={40} y={110} width={120} height={70} fill={c} /><rect x={20} y={60} width={14} height={120} fill={c} /><rect x={166} y={60} width={14} height={120} fill={c} /><path d="M100 20v20" stroke={a} strokeWidth={6} /></>),
  map: ({c, a}) => (<><path d="M20 40l50-15 60 20 50-15v135l-50 15-60-20-50 15z" fill={c} /><path d="M70 25v135M130 45v135" stroke={a} strokeWidth={5} /><circle cx={100} cy={95} r={12} fill={a} /></>),
  eye: ({c, a}) => (<><path d="M10 100q90-80 180 0-90 80-180 0z" fill={c} /><circle cx={100} cy={100} r={32} fill={a} /></>),
};
export const iconNames = Object.keys(ICONS);
export const Icon: React.FC<{name: string; color: string; accent: string; size: number}> = ({name, color, accent, size}) => {
  const f = ICONS[name] || ICONS.question;
  return <svg viewBox="0 0 200 200" width={size} height={size}>{f({c: color, a: accent})}</svg>;
};

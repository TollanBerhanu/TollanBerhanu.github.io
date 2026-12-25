import type { ReactNode } from 'react';

/** One small moving drawing for each project, in the order of `projects` in content/profile.ts. */

const Art = ({ sky, children }: { sky: string; children: ReactNode }) => (
  <svg className="art" viewBox="0 0 400 250" aria-hidden="true" style={{ background: sky }}>{children}</svg>
);

const Screen = ({ x, y, tone, children }: { x: number; y: number; tone: string; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-9 30h18l5 17h-28z" fill="#c5cbe0" />
    <rect x="-40" y="-26" width="80" height="58" rx="6" fill="#f4f5fb" />
    <rect x="-34" y="-20" width="68" height="46" rx="3" fill={tone} />
    {children}
  </g>
);

/** AE3GIS: a diagram on a screen becomes machines that talk to each other. */
const Lab = () => (
  <Art sky="#1d3f77">
    <rect y="196" width="400" height="54" fill="#15305c" />
    <g fill="none" stroke="#7fb2ff" strokeWidth="4">
      <path d="M112 122C160 122 150 66 208 66" /><path d="M112 122H300" /><path d="M112 122C160 122 150 180 208 180" />
    </g>
    {['a', 'b', 'c'].map((w, i) => (
      <circle key={w} r="6" fill="#ffd45c" className="travel" style={{ offsetPath: `path("${['M112 122C160 122 150 66 208 66', 'M112 122H300', 'M112 122C160 122 150 180 208 180'][i]}")`, animationDelay: `${i * -0.9}s` }} />
    ))}
    <Screen x={74} y={122} tone="#0e2248">
      <g fill="#ffd45c"><circle cx="-18" cy="3" r="5" /><circle cx="12" cy="-10" r="5" /><circle cx="18" cy="12" r="5" /></g>
      <path d="M-18 3 12-10M-18 3 18 12" stroke="#ffd45c" strokeWidth="2.5" />
    </Screen>
    {/* A tank that fills and empties, a server and a fan. */}
    <g transform="translate(240 66)">
      <rect x="-32" y="-38" width="64" height="76" rx="10" fill="#dfe4f2" /><rect x="-24" y="-30" width="48" height="60" rx="5" fill="#9fb0d4" />
      <rect x="-24" y="-30" width="48" height="60" rx="5" fill="#3f94e6" className="fill" />
    </g>
    <g transform="translate(330 122)">
      <rect x="-32" y="-48" width="64" height="98" rx="6" fill="#dfe4f2" />
      {[-36, -8, 20].map((y, i) => <g key={y}><rect x="-24" y={y} width="48" height="20" rx="3" fill="#33496f" /><circle cx="14" cy={y + 10} r="4" fill="#5fe08d" className="blink" style={{ animationDelay: `${i * 0.4}s` }} /></g>)}
    </g>
    <g transform="translate(240 180)">
      <circle r="35" fill="#dfe4f2" /><circle r="28" fill="#33496f" />
      <g className="spin" fill="#8fc0ff">{[0, 120, 240].map((a) => <path key={a} d="M0 0C-13-9-10-25 0-25S11-9 0 0" transform={`rotate(${a})`} />)}</g>
      <circle r="5" fill="#fff" />
    </g>
  </Art>
);

const Robot = ({ x, body, dark, flip }: { x: number; body: string; dark: string; flip?: boolean }) => (
  <g transform={`translate(${x} 198) scale(${flip ? -1 : 1} 1)`}>
    <g className="bob" style={{ animationDelay: flip ? '-0.7s' : '0s' }}>
      <path d="M0-120V-136" stroke={dark} strokeWidth="5" /><circle cy="-140" r="7" fill={body} />
      <rect x="-37" y="-122" width="74" height="54" rx="14" fill={body} /><rect x="-20" y="-108" width="54" height="26" rx="13" fill="#10152e" />
      <circle cx="0" cy="-95" r="6" fill="#fff" className="look" /><circle cx="19" cy="-95" r="6" fill="#fff" className="look" />
      <rect x="-28" y="-62" width="56" height="48" rx="10" fill={dark} /><path d="M20-48 48-54" stroke={body} strokeWidth="12" strokeLinecap="round" />
    </g>
    <path d="M-14-14V0M14-14V0" stroke={dark} strokeWidth="12" />
  </g>
);

/** Red team against blue team. */
const Teams = () => (
  <Art sky="#fbd38a">
    <rect y="196" width="400" height="54" fill="#e0a95a" />
    <Robot x={92} body="#e8503f" dark="#a3302a" />
    <Robot x={308} body="#2f6fd6" dark="#1b458f" flip />
    <g className="throw"><rect x="-12" y="-12" width="24" height="24" rx="3" fill="#a3302a" /><path d="M-5-4H5M-5 4H5" stroke="#fff" strokeWidth="3" /></g>
    <path d="M250 104c14 6 24 6 24 6v32c0 16-24 26-24 26s-24-10-24-26v-32s10 0 24-6z" fill="#fff" className="shield" /><path d="M240 134l8 9 14-17" fill="none" stroke="#2f6fd6" strokeWidth="6" className="shield" />
  </Art>
);

/** AgentRed: a sentence goes in, a stream of traffic comes out. */
const Traffic = () => (
  <Art sky="#63203f">
    <rect y="196" width="400" height="54" fill="#48152d" />
    {[62, 104, 146].map((y, i) => (
      <g key={y}>
        <path d={`M196 ${y + 18}H400`} stroke="#8d3a5c" strokeWidth="26" />
        {[0, 1, 2, 3].map((n) => <rect key={n} x="190" y={y + 10} width={[30, 44, 24][i]} height="16" rx="4" fill={(n + i) % 3 ? '#ffb27a' : '#ff5e4d'} className="stream" style={{ animationDelay: `${n * -1.1 - i * 0.37}s` }} />)}
      </g>
    ))}
    <path d="M28 44h150a10 10 0 0 1 10 10v94a10 10 0 0 1-10 10H80l-24 26v-26H28a10 10 0 0 1-10-10V54a10 10 0 0 1 10-10z" fill="#fff" />
    {[[70, 130], [94, 104], [118, 122]].map(([y, w], i) => <rect key={y} x="36" y={y} width={w} height="11" rx="5" fill="#d3bfd0" className="type" style={{ animationDelay: `${i * 0.5}s` }} />)}
  </Art>
);

const Crystal = ({ x, h, a, b, late }: { x: number; h: number; a: string; b: string; late: number }) => (
  <g transform={`translate(${x} 200)`}>
    <path d={`M-20 0V${-h}L0 ${-h - 26}V0z`} fill={a} /><path d={`M20 0V${-h}L0 ${-h - 26}V0z`} fill={b} />
    <path d={`M-12 ${-h + 6}V-14`} stroke="#fff" strokeWidth="5" strokeLinecap="round" className="glint" style={{ animationDelay: `${late}s` }} />
  </g>
);

/** FORESIGHT AI: minerals, and a price line drawing itself. */
const Minerals = () => (
  <Art sky="#0f5a5c">
    <path d="M0 196q100-14 200 0t200 0v54H0z" fill="#0a4244" />
    <Crystal x={64} h={48} a="#8df0cf" b="#3fb89a" late={0} /><Crystal x={104} h={92} a="#ffd45c" b="#dc9f2c" late={0.8} /><Crystal x={146} h={34} a="#ffa3c0" b="#d9638c" late={1.6} />
    <path d="M196 60v128h170" fill="none" stroke="#3d8a8a" strokeWidth="5" />
    <path d="M208 168l28-30 26 16 30-52 26 20 40-54" pathLength="1" fill="none" stroke="#fff" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" className="plot" />
    <circle cx="358" cy="68" r="10" fill="#ffd45c" className="arrive" />
  </Art>
);

/** CyCon: a model put together from blocks. */
const Blocks = () => (
  <Art sky="#a9c8f7">
    <rect y="196" width="400" height="54" fill="#7fa6e2" />
    <g transform="translate(112 0)">
      <rect y="148" width="176" height="48" rx="8" fill="#23408f" /><rect x="18" y="138" width="30" height="14" rx="4" fill="#23408f" />
      <rect x="22" y="166" width="82" height="12" rx="6" fill="#8fb0ff" />
      <g className="stack"><rect y="96" width="118" height="48" rx="8" fill="#e8503f" /><rect x="18" y="86" width="30" height="14" rx="4" fill="#e8503f" /><circle cx="78" cy="120" r="12" fill="#ffc2b5" /></g>
      <g className="stack late"><rect y="44" width="150" height="48" rx="8" fill="#ffc53d" /><path d="M24 78V66M46 78V56M68 78V62M90 78V52" stroke="#8a5b00" strokeWidth="11" strokeLinecap="round" /></g>
    </g>
    <path d="M270 74l34 34-15 1 9 18-9 4-8-18-11 10z" fill="#fff" stroke="#15161c" strokeWidth="4" strokeLinejoin="round" className="pointer" />
  </Art>
);

const drawings = [Lab, Teams, Traffic, Minerals, Blocks];

export const ProjectArt = ({ index }: { index: number }) => {
  const Drawing = drawings[index];
  return Drawing ? <Drawing /> : null;
};

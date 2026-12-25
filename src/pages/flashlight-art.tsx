import { forwardRef } from 'react';

/** Drawings for the flashlight page. The light in the room comes from the upper left. */

export const TorchBody = forwardRef<SVGSVGElement>((_, ref) => (
  <svg ref={ref} className="torch" width="250" height="80" viewBox="0 -40 250 80" aria-hidden="true">
    <ellipse cx="2" cy="0" rx="7" ry="31" fill="#fff6cf" />
    <path d="M2 -33 L40 -20 V20 L2 33 Q10 0 2 -33Z" fill="#c8342b" />
    <path d="M6 8 L40 5 V20 L2 33 Q6 20 6 8Z" fill="#8f1f1c" />
    <path d="M7 -29 L40 -18 V-13 L9 -21Z" fill="#ff8d7a" />
    <rect x="40" y="-22" width="13" height="44" rx="3" fill="#2a2d38" />
    <rect x="53" y="-17" width="165" height="34" fill="#d63d33" />
    <rect x="53" y="3" width="165" height="14" fill="#9c2420" />
    <rect x="53" y="-14" width="165" height="4" fill="#ff8d7a" />
    <rect x="76" y="-22" width="40" height="9" rx="4" fill="#2a2d38" />
    <rect x="80" y="-24" width="16" height="7" rx="3" fill="#ffd45c" />
    <path d="M140 -17v34M152 -17v34M164 -17v34M176 -17v34" stroke="#7d1a18" strokeWidth="4" />
    <path d="M218 -20h14q12 0 12 20t-12 20h-14z" fill="#2a2d38" />
    <path d="M218 4h26q-1 16-12 16h-14z" fill="#171922" />
  </svg>
));

export const Medal = () => (
  <svg viewBox="0 0 120 210" aria-hidden="true">
    <circle cx="60" cy="10" r="5" fill="#33302c" /><circle cx="58.5" cy="8.5" r="1.8" fill="#c9c4b8" />
    <path d="M60 12 L22 112 H50 L66 60Z" fill="#1f8a4c" /><path d="M60 12 L98 112 H70 L54 60Z" fill="#17703c" />
    <path d="M60 12 L36 112 H44 L62 50Z" fill="#ffd23f" /><path d="M60 12 L84 112 H76 L58 50Z" fill="#e0b021" />
    <circle cx="63" cy="153" r="48" fill="#0003" />
    <circle cx="60" cy="150" r="48" fill="#d99a16" /><circle cx="59" cy="148" r="44" fill="#ffd34d" />
    <circle cx="60" cy="150" r="35" fill="#f0b429" />
    <path d="M60 122l8.500 18 19.500 2.500-14.500 13.500 4 19.500-17.500-10-17.500 10 4-19.500L32 142.500l19.500-2.500z" fill="#fff0ad" />
    <path d="M60 122l8.500 18 19.500 2.500-14.500 13.500 4 19.500-17.500-10z" fill="#ffe07a" />
    <path d="M27 128a40 40 0 0 1 22-20" fill="none" stroke="#fffbe0" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

export const Exam = () => (
  <svg viewBox="0 0 190 230" aria-hidden="true">
    <path d="M14 14 L170 4 L184 214 L30 226Z" fill="#0003" />
    <path d="M8 8 L164 2 L176 206 L132 214 L22 220Z" fill="#fbfaf2" /><path d="M176 206 L132 214 L142 180Z" fill="#d8d5c4" />
    <g stroke="#a9bfe0" strokeWidth="1.5">{[50, 72, 94, 116, 138, 160, 182].map((y) => <path key={y} d={`M22 ${y + 4}L${y > 170 ? 138 : 162} ${y}`} />)}</g>
    <g fill="none" stroke="#2c3d73" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M30 46q6-12 9 0t10-2 9 1 12-4 8 2" /><path d="M30 90q8-10 13 0t9-4 10 3 9-9 10 7 12-2" /><path d="M31 112q9-9 14 0t12-3 10 1 13-5" />
      <path d="M31 156q7-11 12 0t11-4 13 3 9-8 12 5" /><path d="M32 178q10-9 14-1t14-4" />
    </g>
    <g fill="none" stroke="#e0362c" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M128 92l7 9 15-20" /><path d="M128 156l7 9 15-20" /><circle cx="136" cy="38" r="24" strokeWidth="4" />
    </g>
    <text x="117" y="48" fontSize="29" fontWeight="700" fill="#e0362c" fontFamily="Public Sans, sans-serif">A+</text>
  </svg>
);

export const Coin = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="53" cy="55" rx="42" ry="42" fill="#0004" /><circle cx="50" cy="50" r="42" fill="#8d97a8" /><circle cx="48" cy="48" r="40" fill="#e9eef5" />
    <circle cx="49" cy="49" r="31" fill="#c3ccda" /><path d="M35 41h28M35 51h28M35 61h28" stroke="#5e6a80" strokeWidth="5" strokeLinecap="round" />
    <path d="M18 36a34 34 0 0 1 18-19" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

export const Chip = () => (
  <svg viewBox="0 0 260 190" aria-hidden="true">
    <path className="hum" d="M10 34q12-26 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0" fill="none" stroke="#ffd45c" strokeWidth="4" strokeLinecap="round" />
    <path d="M36 68h188v112H36z" fill="#0004" /><path d="M30 62h188l10 10v102H30z" fill="#1788a0" /><path d="M30 164h198v10H30z" fill="#0f6274" />
    <rect x="16" y="76" width="42" height="32" rx="3" fill="#c9ced6" /><rect x="16" y="98" width="42" height="10" fill="#959ca8" />
    <rect x="22" y="132" width="34" height="26" rx="3" fill="#23262f" />
    <rect x="104" y="98" width="76" height="34" rx="3" fill="#1c1f28" /><circle cx="112" cy="115" r="3" fill="#4d5363" />
    <g fill="#e8c45c">{Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={106 + i * 8.2} y="92" width="4" height="7" /><rect x={106 + i * 8.2} y="131" width="4" height="7" /></g>)}</g>
    <rect x="82" y="66" width="130" height="10" fill="#14161c" /><rect x="96" y="156" width="116" height="10" fill="#14161c" />
    <circle cx="80" cy="92" r="4" fill="#7dff9a" /><path d="M190 100h22M190 112h22M190 124h22" stroke="#7fd3e2" strokeWidth="3" />
  </svg>
);

export const Moth = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <g className="wing"><path d="M24 22 Q6 2 3 16 Q2 28 24 27Z" fill="#e6d3ac" /><path d="M24 27 Q8 30 12 40 Q18 45 24 30Z" fill="#c9b183" /><circle cx="12" cy="17" r="3.5" fill="#7c6238" /></g>
    <g className="wing right"><path d="M24 22 Q42 2 45 16 Q46 28 24 27Z" fill="#d9c394" /><path d="M24 27 Q40 30 36 40 Q30 45 24 30Z" fill="#b89f6f" /><circle cx="36" cy="17" r="3.5" fill="#7c6238" /></g>
    <ellipse cx="24" cy="27" rx="3.5" ry="10" fill="#6d5732" /><path d="M23 18q-3-7-7-8M25 18q3-7 7-8" stroke="#6d5732" strokeWidth="1.5" fill="none" />
  </svg>
);

/** Separate from the cat, because they show in the dark. */
export const CatEyes = () => (
  <svg className="eyes" viewBox="0 0 220 190" aria-hidden="true">
    {[62, 106].map((x) => <g key={x}><ellipse cx={x} cy="68" rx="11" ry="10" fill="#d9f25c" /><ellipse cx={x} cy="68" rx="3.5" ry="9" fill="#11130a" /></g>)}
  </svg>
);

export const Cat = () => (
  <svg viewBox="0 0 220 190" aria-hidden="true">
    <ellipse cx="112" cy="182" rx="88" ry="8" fill="#0005" />
    <path className="tail" d="M168 168q46 2 40-38-3-16-16-14 8 32-28 28z" fill="#23222e" />
    <path d="M52 182q-10-66 34-92 58-22 84 34 14 34 4 58z" fill="#2c2b39" /><path d="M118 88q42 6 54 44 10 30 2 50h-36q10-50-20-94z" fill="#201f2a" />
    <path d="M40 66 36 18 66 40q18-6 34 0l28-24-2 50q2 42-42 44-44-2-44-44z" fill="#2c2b39" />
    <path d="M44 30l3 20 13-9zM120 28l-4 21-11-9z" fill="#80566a" />
    <path d="M78 84l6 5 6-5z" fill="#d98a9a" /><path d="M84 89v5m0 0q-6 6-12 1m12-1q6 6 12 1" stroke="#0e0e14" strokeWidth="2" fill="none" />
    <path d="M60 86l-30-5M60 92l-30 4M108 86l30-5M108 92l30 4" stroke="#9896a8" strokeWidth="1.5" />
    <path d="M62 182v-22M84 182v-18" stroke="#191822" strokeWidth="3" />
  </svg>
);

export const Window = () => (
  <svg viewBox="0 0 270 330" aria-hidden="true">
    <path d="M10 14h250v300H10z" fill="#0003" />
    <path d="M0 0h256v306H0z" fill="#f2e6cf" /><path d="M244 0h12v306h-12z" fill="#cbb893" />
    <path d="M16 16h224v262H16z" fill="#1b2f63" /><path d="M16 150h224v128H16z" fill="#2c4a86" />
    <circle cx="176" cy="78" r="34" fill="#fff3cf" /><circle cx="164" cy="70" r="6" fill="#ecdcae" /><circle cx="186" cy="90" r="8" fill="#ecdcae" />
    <g fill="#fff">{[[44, 50, 2], [84, 92, 1.5], [58, 134, 2], [112, 44, 1.5], [214, 142, 2], [132, 122, 1.5], [98, 170, 1.5], [222, 36, 1.5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
    <path d="M16 232q40-40 84-14t74-20 66 10v70H16z" fill="#14254f" /><path d="M16 256q60-26 116-8t108-12v42H16z" fill="#0d1a3b" />
    <path d="M122 16h12v262h-12zM16 142h224v11H16z" fill="#f2e6cf" /><path d="M130 16h4v126h-4zM130 153h4v125h-4z" fill="#cbb893" />
    <path d="M-10 292h278v20H-10z" fill="#fbf2de" /><path d="M-10 304h278v8H-10z" fill="#cbb893" />
  </svg>
);

export const Poster = () => (
  <svg viewBox="0 0 300 380" aria-hidden="true">
    <path d="M0 0h300v380H0z" fill="#ff9464" /><path d="M0 0h300v120H0z" fill="#ffb27a" />
    <circle cx="150" cy="172" r="78" fill="#ffe3a0" />
    <path d="M0 214q60-52 120-18t180-34v218H0z" fill="#a4587f" /><path d="M0 248q90-40 170-10t130-14v156H0z" fill="#6d3f78" />
    <path d="M104 380 142 246h16l38 134z" fill="#3b3f49" /><path d="M147 262h6l2 18h-10zM144 296h12l2 26h-16zM140 340h20l3 40h-26z" fill="#f4eed8" />
    <g transform="translate(150 282)"><path d="M-46 28v-62q0-16 16-16h60q16 0 16 16v62z" fill="#f7f8fa" /><path d="M-46-6h92v34h-92z" fill="#1c6fc4" /><path d="M-36-40h72v28h-72z" fill="#243447" /><path d="M-30-40h16l-12 28h-10v-20z" fill="#ffffff40" /><circle cx="-32" cy="8" r="7" fill="#fff2b8" /><circle cx="32" cy="8" r="7" fill="#fff2b8" /><path d="M-50 22h100v8h-100zM-42 30h18v12h-18zM24 30h18v12h-18z" fill="#1b1d24" /></g>
    <text x="150" y="52" textAnchor="middle" fontSize="40" fontWeight="700" fill="#4a2350" fontFamily="Unbounded, Verdana, sans-serif" letterSpacing="-2">Road trip</text>
  </svg>
);

// ------------------------------------------------------------- characters

export const Ghost = () => (
  <svg viewBox="0 0 120 150" aria-hidden="true">
    <path className="sheet-tail" d="M12 62a48 48 0 0 1 96 0v70q-8 14-16 0t-16 0-16 0-16 0-16 0-16 0z" fill="#eafff6" />
    <path d="M84 24a48 48 0 0 1 24 38v70q-8 14-16 0-4-7-8-7 14-52 0-101z" fill="#bfe8da" />
    <ellipse cx="44" cy="62" rx="7" ry="10" fill="#17342e" /><ellipse cx="76" cy="62" rx="7" ry="10" fill="#17342e" />
    <circle cx="46" cy="58" r="2.5" fill="#fff" /><circle cx="78" cy="58" r="2.5" fill="#fff" />
    <ellipse cx="60" cy="84" rx="6" ry="8" fill="#17342e" />
    <circle cx="32" cy="78" r="6" fill="#ff9dbb88" /><circle cx="88" cy="78" r="6" fill="#ff9dbb88" />
  </svg>
);

export const Spider = () => (
  <svg viewBox="0 0 90 80" aria-hidden="true">
    <g fill="none" stroke="#1d1a28" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M30 40 12 26 4 40M30 46 8 46 2 60M32 52 14 62 14 76" /><path d="M60 40 78 26 86 40M60 46 82 46 88 60M58 52 76 62 76 76" />
    </g>
    <circle cx="45" cy="34" r="24" fill="#2f2b40" /><path d="M56 13a24 24 0 0 1 0 42 40 40 0 0 0 0-42z" fill="#1d1a28" />
    <circle cx="45" cy="57" r="13" fill="#2f2b40" />
    <circle cx="39" cy="56" r="5.5" fill="#fff" /><circle cx="51" cy="56" r="5.5" fill="#fff" /><circle cx="40" cy="58" r="2.5" fill="#11101a" /><circle cx="50" cy="58" r="2.5" fill="#11101a" />
    <path d="M40 65q5 4 10 0" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const Duck = () => (
  <svg viewBox="0 0 130 116" aria-hidden="true">
    <ellipse cx="66" cy="110" rx="50" ry="5" fill="#0003" />
    <path d="M14 66q4 42 52 42 52 0 54-46 0-10-8-6-14 8-34 2-18-6-30 2-16 10-34 6z" fill="#ffd23f" />
    <path d="M118 56q2 52-52 52-30 0-44-18 60 14 96-34z" fill="#e8ac1c" />
    <circle cx="46" cy="36" r="29" fill="#ffd23f" /><path d="M66 15a29 29 0 0 1-8 47q14-22 8-47z" fill="#e8ac1c" />
    <path d="M20 38Q0 36 2 46q10 8 24 2z" fill="#ff7d3c" /><path d="M4 45q10 4 22 1l0 3q-14 5-23-2z" fill="#c9541c" />
    <circle cx="34" cy="29" r="6" fill="#1b1a22" /><circle cx="32" cy="27" r="2" fill="#fff" />
    <path d="M66 78q20-10 36 0-8 16-24 14-10-2-12-14z" fill="#ffe27a" />
  </svg>
);

/** The cow from the road trip, painted in oils. Her eyes move. */
export const Portrait = () => (
  <svg viewBox="0 0 230 280" aria-hidden="true">
    <path d="M8 12h222v268H8z" fill="#0004" /><path d="M0 0h222v268H0z" fill="#c9962e" /><path d="M10 10h202v248H10z" fill="#8f6518" /><path d="M18 18h186v232H18z" fill="#3f2f2a" />
    <path d="M18 18h186v232H18z" fill="#6b4a3a" opacity="0.5" />
    <path d="M40 250q8-54 72-54t72 54z" fill="#5b1f2e" />
    <g fill="#fffaf0">{[56, 74, 92, 111, 130, 148, 166].map((x, i) => <ellipse key={x} cx={x} cy={204 + Math.abs(i - 3) * -3} rx="14" ry="17" />)}</g>
    <path d="M58 92Q40 64 54 40M164 92q18-28 4-52" fill="none" stroke="#f1e6cc" strokeWidth="12" strokeLinecap="round" />
    <path d="M62 104q-34-14-40 4 14 20 44 14zM160 104q34-14 40 4-14 20-44 14z" fill="#8a4f2c" />
    <path d="M62 96q4-30 49-30t49 30q2 60-14 84-12 16-35 16t-35-16q-16-24-14-84z" fill="#a86238" />
    <path d="M96 68h30l-6 78h-18z" fill="#f4e6d2" />
    <ellipse cx="111" cy="170" rx="36" ry="25" fill="#e9c9a8" /><ellipse cx="97" cy="168" rx="5" ry="7" fill="#7a5240" /><ellipse cx="125" cy="168" rx="5" ry="7" fill="#7a5240" />
    <path d="M94 184q17 8 34 0" fill="none" stroke="#7a5240" strokeWidth="3" strokeLinecap="round" />
    <circle cx="82" cy="118" r="12" fill="#fff" /><circle cx="140" cy="118" r="12" fill="#fff" />
    <g className="stare"><circle cx="82" cy="118" r="6.5" fill="#1b1412" /><circle cx="140" cy="118" r="6.5" fill="#1b1412" /></g>
    <path d="M68 108q14-10 28 0M126 108q14-10 28 0" fill="none" stroke="#7d4424" strokeWidth="6" strokeLinecap="round" />
    <path d="M72 262h78v18H72z" fill="#e3b94c" /><path d="M84 271h54" stroke="#7a5615" strokeWidth="3" strokeDasharray="9 4" />
  </svg>
);

export const Mouse = () => (
  <svg viewBox="0 0 96 56" aria-hidden="true">
    <path d="M12 42Q-6 40 2 24q4-8 10-4" fill="none" stroke="#d99aa6" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M8 48q0-32 36-32 18 0 30 14 10 6 16 14 2 6-6 6H14q-6 0-6-2z" fill="#a9a4b8" /><path d="M8 48q18 0 82-4 2 6-6 6H14q-6 0-6-2z" fill="#857f97" />
    <circle cx="58" cy="17" r="12" fill="#a9a4b8" /><circle cx="58" cy="18" r="7.5" fill="#e5b3bf" />
    <circle cx="75" cy="33" r="3.5" fill="#16141f" /><circle cx="91" cy="43" r="3.5" fill="#e98ba0" />
    <g className="feet" stroke="#e5b3bf" strokeWidth="5" strokeLinecap="round"><path d="M26 49v4M64 49v4" /></g>
  </svg>
);

/** The robot from Break in, off duty. */
export const Sleeper = () => (
  <svg viewBox="0 0 220 170" aria-hidden="true">
    <ellipse cx="108" cy="162" rx="98" ry="7" fill="#0004" />
    <path d="M58 52V34" stroke="#a3302a" strokeWidth="6" /><circle cx="58" cy="30" r="8" fill="#ff8d7a" />
    <rect x="14" y="50" width="92" height="70" rx="18" fill="#e8503f" /><path d="M90 52q16 4 16 18v32q0 18-18 18 10-32 2-68z" fill="#b93a2e" />
    <rect x="24" y="68" width="66" height="34" rx="17" fill="#10152e" />
    <g className="asleep" stroke="#fff" strokeWidth="4" strokeLinecap="round"><path d="M36 87h12M66 87h12" /></g>
    <g className="awake" fill="#fff"><circle cx="42" cy="85" r="7" /><circle cx="72" cy="85" r="7" /></g>
    <path d="M44 162q-10-46 34-60 60-22 108 8 26 18 22 52z" fill="#5f86d8" /><path d="M208 162q4-34-22-52-14-9-30-14 30 22 16 66z" fill="#4568b4" />
    <path d="M60 116q50-26 120 0M52 138q70-22 146 0" fill="none" stroke="#fff" strokeWidth="5" opacity="0.55" />
  </svg>
);

export const Paw = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="27" rx="9" ry="8" /><ellipse cx="7" cy="18" rx="4" ry="5.5" /><ellipse cx="15" cy="9" rx="4" ry="5.5" /><ellipse cx="26" cy="9" rx="4" ry="5.5" /><ellipse cx="34" cy="18" rx="4" ry="5.5" /></svg>
);

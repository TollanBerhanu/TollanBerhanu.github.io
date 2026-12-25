import type { Stop } from '@/content/roadTrip';
import { box, dot, line } from './scenery';

/** The sky, hills and road that every scene shares. */

type C = CanvasRenderingContext2D;

export interface Light {
  top: string;
  bottom: string;
  far: string;
  near: string;
  ground: string;
  edge: string;
  /** How dark it is, from 0 to 1. */
  night: number;
}

/** From dawn in Jimma to night at the end of the road. */
export const lights: Record<Stop['id'], Light> = {
  jimma: { top: '#7fbfdc', bottom: '#ffe0a6', far: '#8fb59a', near: '#5d9560', ground: '#4b8a46', edge: '#3a7038', night: 0 },
  addis: { top: '#4fa9e6', bottom: '#d5effa', far: '#8ab0a4', near: '#6b9a68', ground: '#7fa35a', edge: '#668746', night: 0 },
  amsterdam: { top: '#86aeca', bottom: '#eaf0ec', far: '#a9bfc0', near: '#86a994', ground: '#6a9c62', edge: '#527f4d', night: 0 },
  idaho: { top: '#3f94d6', bottom: '#f3ead2', far: '#93a7c9', near: '#75966e', ground: '#93a95d', edge: '#768b48', night: 0 },
  lab: { top: '#5a72ba', bottom: '#ffcf98', far: '#8c83ae', near: '#b39a72', ground: '#c9b07a', edge: '#a58d5c', night: 0.12 },
  sunnyvale: { top: '#503f92', bottom: '#ff9464', far: '#a4587f', near: '#c0784f', ground: '#d49c52', edge: '#a8743c', night: 0.35 },
  next: { top: '#0a0f2c', bottom: '#33427f', far: '#232c5c', near: '#1a2246', ground: '#141b38', edge: '#0d132a', night: 1 },
};

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const to = channels(b);
  return `#${channels(a).map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
export const blend = (a: Light, b: Light, t: number): Light => ({
  top: mix(a.top, b.top, t),
  bottom: mix(a.bottom, b.bottom, t),
  far: mix(a.far, b.far, t),
  near: mix(a.near, b.near, t),
  ground: mix(a.ground, b.ground, t),
  edge: mix(a.edge, b.edge, t),
  night: a.night + (b.night - a.night) * t,
});

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** A fixed random number for a position. */
export const noise = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5;
  return s - Math.floor(s);
};

export interface View {
  width: number;
  height: number;
  /** Where the ground meets the sky, in screen pixels. */
  base: number;
  scale: number;
  camera: number;
  time: number;
  /** How tall the mountains are, from 0 to 1. */
  peaks: number;
  /** Where the sun is, and how low: 1 is setting. */
  sun: { x: number; y: number; low: number };
  /** Leaves the sky itself see-through, for Sand, which only has grains where there's something to draw. */
  bare?: boolean;
  /** How much the clouds hide the sun, from 0 to 1. */
  haze?: number;
}

export const drawSky = (c: C, light: Light, v: View) => {
  const { width: w, height: h, base, scale: s, camera, time, sun } = v;
  const { top, bottom, far, near, night } = light;
  if (!v.bare) {
    const sky = c.createLinearGradient(0, 0, 0, base);
    sky.addColorStop(0, top);
    sky.addColorStop(1, bottom);
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
  }

  if (night > 0.25) {
    for (let i = 0; i < 90; i++) {
      c.globalAlpha = ((night - 0.25) / 0.75) * (0.75 + Math.sin(time * 1.6 + i * 2.3) * 0.25);
      dot(c, '#fff', noise(i) * w, noise(i + 300) * base * 0.8, 0.8 + noise(i + 70) * 1.3);
    }
    c.globalAlpha = 1;
  }
  c.globalAlpha = clamp(1.6 - night * 1.6, 0, 1) * (1 - (v.haze ?? 0) * 0.94);
  dot(c, '#fff4c81f', sun.x, sun.y, 118 * s);
  dot(c, '#fff4c840', sun.x, sun.y, (78 + Math.sin(time) * 2) * s);
  dot(c, sun.low > 0.7 ? '#ffd9a0' : '#fffbe6', sun.x, sun.y, 46 * s);
  if (night > 0.5) {
    c.globalAlpha = (night - 0.5) * 2;
    // A crescent: the moon, minus a smaller circle.
    c.save();
    c.beginPath();
    c.rect(0, 0, w, h);
    c.arc(w * 0.78 + 16 * s, h * 0.17 - 8 * s, 33 * s, 0, 7);
    c.clip('evenodd');
    dot(c, '#f3efdd', w * 0.78, h * 0.17, 38 * s);
    c.restore();
  }
  for (let i = 0; i < 9; i++) {
    const x = ((((noise(i) * 2600 + i * 420 - camera * 0.12 * s - time * 7) % (w + 500)) + w + 500) % (w + 500)) - 250;
    const y = base * (0.1 + noise(i + 9) * 0.34);
    c.globalAlpha = 0.72 - night * 0.6;
    const r = (24 + noise(i + 4) * 18) * s;
    dot(c, '#fff', x, y, r * 2.3, r * 0.62);
    dot(c, '#fff', x - r * 0.6, y - r * 0.5, r, r * 0.8);
    dot(c, '#fff', x + r * 0.6, y - r * 0.34, r * 0.8, r * 0.62);
  }
  c.globalAlpha = 1;

  const ridge = (color: string, drift: number, lift: number, wave: number, jag: number) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, base + 4);
    for (let px = 0; px <= w + 14; px += 14) {
      const u = px / s + camera * drift;
      const roll = Math.sin(u * 0.0031) * 0.5 + Math.sin(u * 0.0072 + 2) * 0.3 + Math.sin(u * 0.0017 + 5) * 0.6;
      const k = u / 130;
      const n = Math.floor(k);
      const peak = noise(n) + (noise(n + 1) - noise(n)) * (k - n);
      c.lineTo(px, base - (lift + roll * wave + peak * jag * v.peaks) * s);
    }
    c.lineTo(w, base + 4);
    c.fill();
  };
  ridge(mix(far, bottom, 0.35), 0.16, 175, 46, 260);
  ridge(far, 0.28, 120, 42, 130);
  ridge(near, 0.5, 62, 34, 0);
};

/** Evening falls on whatever was drawn before. */
export const drawDusk = (c: C, night: number, from: number, to: number, below: number) => {
  if (night <= 0.02) return;
  const dusk = c.createLinearGradient(0, -420, 0, -60);
  dusk.addColorStop(0, 'rgba(14, 18, 58, 0)');
  dusk.addColorStop(1, `rgba(14, 18, 58, ${night * 0.34})`);
  c.fillStyle = dusk;
  c.fillRect(from, -420, to - from, 426 + below);
};

export const drawRoad = (c: C, from: number, to: number, below: number, edge: string) => {
  box(c, '#c9c3b2', from, 8, to - from, 6);
  box(c, '#4a4e59', from, 14, to - from, 62);
  box(c, '#3b3f49', from, 66, to - from, 10);
  for (let x = Math.floor(from / 90) * 90; x < to; x += 90) box(c, '#f4eed8', x, 42, 46, 5);
  box(c, edge, from, 76, to - from, Math.max(0, below - 76));
  for (let i = Math.floor(from / 46); i < to / 46; i++) {
    const x = i * 46 + noise(i) * 30;
    const y = 92 + noise(i + 50) * Math.max(20, below - 120);
    line(c, '#ffffff24', 3, [x, y], [x - 5, y - 13]);
    line(c, '#0000001f', 3, [x + 5, y], [x + 9, y - 11]);
  }
};

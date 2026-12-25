import type { Kind, Level } from './breakin';
import { at, box, dot, line, poly } from './scenery';
import { clamp, noise } from './sky';

type C = CanvasRenderingContext2D;
export interface Spot { x: number; y: number }

const TAU = Math.PI * 2;

// ------------------------------------------------------------- islands
// Each is drawn with its feet at y = 0 and is about 100 wide.

const ground = (c: C, w: number, dark: boolean) => {
  const [grass, light, side, deep] = dark ? ['#4a4258', '#5c536b', '#332d40', '#262132'] : ['#6fbf5b', '#8ad672', '#c99a5b', '#a87b45'];
  poly(c, deep, [-w, 4], [w, 4], [w * 0.62, 40], [w * 0.1, 54], [-w * 0.5, 42]);
  poly(c, side, [-w, 4], [w * 0.2, 4], [w * 0.1, 54], [-w * 0.5, 42]);
  dot(c, dark ? '#3a3349' : '#f2dc9c', 0, 5, w, w * 0.37);
  dot(c, grass, 0, 0, w * 0.93, w * 0.33);
  dot(c, light, -w * 0.12, -w * 0.04, w * 0.72, w * 0.24);
};
const blinkers = (c: C, time: number, x: number, y: number, rows: number, gap: number) => {
  for (let i = 0; i < rows; i++) dot(c, Math.sin(time * (4 + i) + i * 9) > -0.2 ? '#6df09a' : '#2b6a4a', x, y + i * gap, 3);
};

const builds: Record<Kind, (c: C, time: number, on: boolean) => void> = {
  net(c, time) {
    poly(c, '#2a2536', [-9, 0], [9, 0], [4, -86], [-4, -86]);
    line(c, '#8f86a6', 3, [-8, -8], [6, -40], [-5, -40], [4, -72]);
    at(c, 2, -88, 1, () => {
      c.rotate(-0.5 + Math.sin(time * 0.7) * 0.25);
      c.fillStyle = '#e9e4f2';
      c.beginPath();
      c.ellipse(0, 0, 30, 12, -0.4, 0, Math.PI);
      c.fill();
      line(c, '#b7afc9', 3, [0, 4], [8, -16]);
      dot(c, '#ff5a4a', 8, -18, 4.5);
    });
    [0, 1, 2].forEach((i) => {
      const k = (time * 0.5 + i / 3) % 1;
      c.strokeStyle = `rgba(255, 90, 74, ${(1 - k) * 0.7})`;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(4, -104, 10 + k * 34, -1.9, -0.6);
      c.stroke();
    });
  },
  cafe(c) {
    box(c, '#fff3d6', -34, -48, 68, 48);
    box(c, '#e3cfa2', 12, -48, 22, 48);
    poly(c, '#7a4634', [-42, -48], [42, -48], [30, -70], [-30, -70]);
    for (let i = 0; i < 6; i++) box(c, i % 2 ? '#fff' : '#ff6b57', -38 + i * 12.7, -48, 12.7, 13, 3);
    box(c, '#3d2a24', -26, -30, 18, 30);
    box(c, '#8fd3ee', -2, -30, 24, 16);
    dot(c, '#fff', 40, -4, 11, 4);
    box(c, '#fff', 37, -16, 7, 10, 2);
  },
  mail(c) {
    box(c, '#7b5a3c', -4, -26, 8, 26);
    box(c, '#2f6fd6', -27, -68, 54, 42, 16);
    box(c, '#2f6fd6', -27, -50, 54, 24);
    box(c, '#1d4b9c', 8, -66, 19, 40, 8);
    box(c, '#0f2c63', -20, -54, 24, 6, 3);
    line(c, '#ff5a4a', 5, [28, -44], [28, -72], [40, -72]);
    poly(c, '#fff', [-16, -52], [2, -52], [2, -66], [-16, -66]);
  },
  printer(c, time) {
    poly(c, '#fff', [-18, -48], [18, -48], [15, -76], [-15, -76]);
    box(c, '#e6e9f2', -34, -50, 68, 36, 7);
    box(c, '#b8bfd2', 6, -50, 28, 36, 7);
    box(c, '#3b4260', -24, -28, 48, 8, 3);
    const out = (time * 0.35) % 1;
    box(c, '#fff', -17, -22, 34, 6 + out * 18);
    dot(c, '#6df09a', 22, -41, 3.5);
    box(c, '#5a627f', -28, -14, 8, 14);
    box(c, '#5a627f', 20, -14, 8, 14);
  },
  camera(c, time) {
    box(c, '#5a627f', -4, -78, 8, 78);
    box(c, '#444b66', -14, -5, 28, 6, 3);
    at(c, 0, -78, 1, () => {
      c.scale(Math.cos(time * 0.8) > 0 ? 1 : -1, 1);
      c.rotate(0.16);
      box(c, '#f4f5fb', -18, -14, 44, 21, 6);
      box(c, '#c5cbe0', -18, -3, 44, 10, 5);
      dot(c, '#10152e', 27, -4, 7, 8);
      dot(c, '#ff5a4a', -10, -7, 3);
      poly(c, '#fff6b01f', [34, -10], [92, -30], [92, 38], [34, 3]);
    });
  },
  files(c) {
    box(c, '#ffb648', -30, -74, 60, 74, 4);
    box(c, '#dc8f22', 14, -74, 16, 74, 4);
    [-68, -45, -22].forEach((y) => {
      box(c, '#ffd48a', -25, y, 36, 18, 2);
      box(c, '#a5660f', -13, y + 6, 12, 4, 2);
    });
    poly(c, '#fff', [-20, -74], [4, -74], [2, -90], [-17, -88]);
  },
  badge(c) {
    box(c, '#8c93ab', -38, -62, 12, 62);
    box(c, '#8c93ab', 26, -62, 12, 62);
    box(c, '#2f9e8f', -44, -74, 88, 15, 4);
    for (let i = 0; i < 4; i++) box(c, '#4f5673', -20 + i * 12, -54, 4, 54);
    box(c, '#4f5673', -26, -40, 52, 4);
    box(c, '#10152e', 27, -42, 10, 15, 2);
    dot(c, '#ff5a4a', 32, -36, 2.6);
  },
  server(c, time) {
    box(c, '#39406a', -28, -92, 56, 92, 5);
    box(c, '#262b4d', 10, -92, 18, 92, 5);
    for (let i = 0; i < 5; i++) box(c, '#4f5890', -22, -85 + i * 16.5, 38, 11, 2);
    blinkers(c, time, 10, -79.5, 5, 16.5);
  },
  laptop(c, time) {
    poly(c, '#d5daea', [-40, -8], [40, -8], [48, 3], [-48, 3]);
    box(c, '#aeb5cd', -48, 1, 96, 5, 2);
    box(c, '#2b3150', -36, -60, 72, 52, 5);
    box(c, '#74e0c1', -31, -55, 62, 42, 2);
    [0, 1, 2, 3].forEach((i) => box(c, '#1b6b58', -26, -50 + i * 9, 18 + ((i * 17 + Math.floor(time * 2)) % 4) * 9, 4, 2));
  },
  backup(c) {
    box(c, '#8a93ad', -34, -64, 68, 62, 7);
    box(c, '#6b7490', 10, -64, 24, 62, 7);
    box(c, '#a9b2ca', -27, -57, 46, 48, 4);
    c.strokeStyle = '#4c5470';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(-4, -33, 12, 0, TAU);
    c.stroke();
    line(c, '#4c5470', 4, [-4, -48], [-4, -18]);
    line(c, '#4c5470', 4, [-19, -33], [11, -33]);
  },
  control(c, time) {
    box(c, '#f0ede4', -40, -56, 80, 56);
    box(c, '#c7c2b3', 14, -56, 26, 56);
    box(c, '#2c4a63', -34, -48, 66, 22, 3);
    line(c, '#6df09a', 3, ...Array.from({ length: 9 }, (_, i): [number, number] => [-30 + i * 7.4, -37 + Math.sin(i * 1.7 + time * 4) * 5]));
    box(c, '#5b4636', -10, -20, 16, 20);
    line(c, '#5a627f', 4, [24, -56], [24, -88]);
    dot(c, Math.sin(time * 5) > 0 ? '#ff5a4a' : '#8f342b', 24, -90, 4.5);
  },
  plant(c, time, on) {
    // Homes behind it, whose lights depend on you.
    ([[-88, -8, '#ff9d78', '#c2543c'], [82, -6, '#8fb0ff', '#3c5fb8'], [112, 6, '#ffcf4d', '#c98a1c']] as const).forEach(([x, y, wall, roof]) => at(c, x, y, 1, () => {
      box(c, wall, -17, -28, 34, 28);
      poly(c, roof, [-23, -28], [23, -28], [0, -48]);
      box(c, on ? '#fff6b0' : '#39405e', -8, -21, 16, 13);
    }));
    line(c, '#6b7490', 7, [-26, 0], [-20, -72]);
    line(c, '#6b7490', 7, [26, 0], [20, -72]);
    line(c, '#8a93ad', 4, [-24, -22], [21, -56]);
    line(c, '#8a93ad', 4, [24, -22], [-21, -56]);
    box(c, '#e9eef7', -40, -128, 80, 58, 8);
    box(c, '#b9c4da', 14, -128, 26, 58, 8);
    poly(c, '#2f6fd6', [-46, -126], [46, -126], [0, -154]);
    poly(c, '#1d4b9c', [8, -126], [46, -126], [0, -154]);
    c.fillStyle = on ? '#3f94e6' : '#7d879e';
    c.beginPath();
    c.moveTo(0, -120);
    c.quadraticCurveTo(17, -99, 0, -84);
    c.quadraticCurveTo(-17, -99, 0, -120);
    c.fill();
    box(c, '#d2622e', 34, -24, 34, 24, 3);
    line(c, '#ffb27a', 6, [40, -24], [40, -34], [18, -34]);
    if (on) for (let i = 0; i < 7; i++) {
      const k = (time * 1.1 + i / 7) % 1;
      dot(c, '#bfeaff', 70 + k * 26, -14 - Math.sin(k * Math.PI) * 14 + k * 26, 4.5 - k * 2);
    }
  },
};

/** The attacker. `mood` is what it's up to. */
export const robot = (c: C, time: number, mood: 'wait' | 'walk' | 'stuck' | 'glee', flip: boolean) => {
  c.save();
  if (flip) c.scale(-1, 1);
  const step = mood === 'walk' ? Math.sin(time * 16) : 0;
  const jump = mood === 'glee' ? Math.abs(Math.sin(time * 7)) * 22 : 0;
  if (mood === 'walk') c.rotate(Math.sin(time * 9) * 0.09);
  c.translate(0, -jump);
  line(c, '#7d211c', 8, [-9, -18], [-9 - step * 7, -1]);
  line(c, '#7d211c', 8, [9, -18], [9 + step * 7, -1]);
  const bob = mood === 'wait' ? Math.sin(time * 3) * 1.5 : 0;
  c.translate(0, bob);
  box(c, '#a3302a', -18, -46, 36, 31, 8);
  // Arms: out for balance on a cable, up when it wins, down when it's stuck.
  const arm = { wait: -34, walk: -46 + step * 5, stuck: -18, glee: -72 }[mood];
  line(c, '#e8503f', 8, [-18, -38], [-33, arm]);
  line(c, '#e8503f', 8, [18, -38], [33, mood === 'walk' ? -46 - step * 5 : arm]);
  line(c, '#a3302a', 4, [0, -86], [0, -97]);
  dot(c, mood === 'stuck' ? '#7d211c' : '#ff8d7a', 0, -100, 5.5);
  box(c, '#e8503f', -26, -88, 52, 39, 11);
  box(c, '#10152e', -14, -78, 36, 18, 9);
  const blink = mood === 'wait' && Math.sin(time * 1.3) > 0.97 ? 0.15 : 1;
  if (mood === 'stuck') {
    [-4, 12].forEach((x) => line(c, '#fff', 3, [x - 4, -66], [x + 4, -70]));
  } else if (mood === 'glee') {
    [-4, 12].forEach((x) => line(c, '#fff', 3, [x - 5, -67], [x, -73], [x + 5, -67]));
  } else [-4, 12].forEach((x) => dot(c, '#fff', x, -69, 4.5, 4.5 * blink));
  c.restore();
};

/** A cardboard water plant, propped up with a stick. */
const decoy = (c: C, time: number) => {
  c.save();
  c.rotate(Math.sin(time * 2.2) * 0.05);
  line(c, '#8b6430', 5, [16, 0], [4, -50]);
  poly(c, '#d9a868', [-34, 0], [34, 0], [30, -58], [46, -58], [0, -92], [-46, -58], [-30, -58]);
  poly(c, '#f2cf98', [-28, -4], [26, -4], [23, -56], [-24, -56]);
  c.fillStyle = '#3f94e6';
  c.beginPath();
  c.moveTo(-1, -50);
  c.quadraticCurveTo(16, -28, -1, -14);
  c.quadraticCurveTo(-18, -28, -1, -50);
  c.fill();
  c.restore();
};

// ---------------------------------------------------------------- the sea

interface Walker { from: number; to: number; k: number; flip: boolean }

/** Draws the islands, the cables between them and whoever is walking on them. */
export class Archipelago {
  private ctx: CanvasRenderingContext2D;
  private stop = new AbortController();
  private width = 0;
  private height = 0;
  private scale = 1;
  private frame = 0;
  private last = 0;
  private time = 0;
  private level!: Level;
  private walkers: Walker[] = [];
  /** Seconds since each cable was cut, or null while it holds. */
  private cuts: (number | null)[] = [];
  private lure: number | null = null;
  private hot: number | null = null;
  private next: (number | undefined)[] = [];
  private end: 'won' | 'lost' | null = null;
  private splashes: { x: number; y: number; age: number }[] = [];
  spots: Spot[] = [];

  constructor(private canvas: HTMLCanvasElement, private still: boolean, private onLayout: () => void) {
    this.ctx = canvas.getContext('2d')!;
    window.addEventListener('resize', () => this.resize(), { signal: this.stop.signal });
    document.addEventListener('visibilitychange', () => this.wake(), { signal: this.stop.signal });
    document.fonts?.ready.then(() => this.wake());
  }

  destroy() {
    this.stop.abort();
    cancelAnimationFrame(this.frame);
    this.frame = -1;
  }

  /** Shows a level as it stands, with nothing moving. */
  set(level: Level, cut: boolean[], where: number[], lure: number | null) {
    const same = this.level === level;
    this.level = level;
    this.cuts = cut.map((c) => (c ? 9 : null));
    this.walkers = where.map((here) => ({ from: here, to: here, k: 1, flip: false }));
    this.lure = lure;
    this.end = null;
    if (!same) this.resize();
    this.wake();
  }

  /** Marks the cable each attacker will take next. */
  hint(next: (number | undefined)[]) {
    this.next = next;
    this.wake();
  }
  highlight(cable: number | null) {
    this.hot = cable;
    this.wake();
  }
  setLure(lure: number | null) {
    this.lure = lure;
    this.wake();
  }
  finish(end: 'won' | 'lost' | null) {
    this.end = end;
    this.wake();
  }
  snap(cable: number) {
    this.cuts[cable] = this.still ? 9 : 0;
    const [a, b] = this.level.cables[cable].map((i) => this.spots[i]);
    if (!this.still) [0.3, 0.7].forEach((t) => this.splashes.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + 30 * this.scale, age: -0.28 }));
    this.wake();
  }
  walk(who: number, to: number): Promise<void> {
    const w = this.walkers[who];
    const from = w.to;
    const flip = this.spots[to].x < this.spots[from].x - 4;
    this.walkers[who] = { from, to, k: this.still ? 1 : 0, flip };
    this.wake();
    return new Promise((done) => setTimeout(done, this.still ? 0 : 760));
  }

  private resize() {
    this.width = this.canvas.clientWidth || window.innerWidth;
    this.height = this.canvas.clientHeight || window.innerHeight;
    const density = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = this.width * density;
    this.canvas.height = this.height * density;
    this.ctx.setTransform(density, 0, 0, density, 0, 0);
    const { width: w, height: h } = this;
    const tall = h > w * 1.05;
    // On a phone the attackers come from the top.
    const area = tall
      ? { x: w * 0.13, y: h * 0.25, w: w * 0.74, h: h * 0.54 }
      : { x: Math.max(80, w * 0.08), y: h * 0.27, w: w * 0.92 - Math.max(80, w * 0.08) - Math.min(w * 0.06, 80), h: h * 0.58 };
    this.scale = tall ? clamp(Math.min(w / 780, h / 1500), 0.4, 1) : clamp(Math.min(w / 1240, h / 860), 0.46, 1.4);
    if (this.level) {
      this.spots = this.level.islands.map(({ u, v }) => ({ x: area.x + (tall ? v : u) * area.w, y: area.y + (tall ? u * (u < 1 ? 0.92 : 1) : v) * area.h }));
      this.onLayout();
    }
    this.wake();
  }

  /** The middle of a cable, where its scissors go. */
  middle(cable: number): Spot {
    const [a, b] = this.level.cables[cable].map((i) => this.spots[i]);
    // The last cables all meet at the plant, so theirs sit further out.
    return this.along(a, b, b === this.spots[this.spots.length - 1] ? 0.4 : 0.5);
  }

  /** A point on a cable. They hang from a post on each island. */
  private along(a: Spot, b: Spot, t: number): Spot {
    const s = this.scale;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const sag = Math.min(26, Math.hypot(dx, dy) * 0.1) * s;
    const curve = 4 * t * (1 - t);
    // One that runs up and down the screen bends sideways, around the buildings.
    const steep = clamp(1 - Math.abs(dx) / (90 * s), 0, 1);
    return { x: a.x + dx * t + curve * steep * 62 * s * (b === this.spots[this.spots.length - 1] ? -1 : 1), y: a.y + dy * t - 12 * s + curve * sag };
  }

  private wake() {
    if (this.frame || document.hidden || !this.level) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (document.hidden) return;
    const dt = clamp((now - this.last) / 1000, 0.004, 0.05);
    this.last = now;
    if (!this.still) this.time += dt;
    this.walkers.forEach((w) => (w.k = Math.min(1, w.k + dt / 0.72)));
    this.cuts = this.cuts.map((c) => (c === null ? null : c + dt));
    this.splashes.forEach((p) => (p.age += dt));
    this.splashes = this.splashes.filter((p) => p.age < 0.7);
    this.draw();
    if (!this.still) this.frame = requestAnimationFrame(this.tick);
  };

  private draw() {
    const { ctx: c, width: w, height: h, scale: s, time, level, spots } = this;
    const sea = c.createLinearGradient(0, 0, 0, h);
    sea.addColorStop(0, '#5fd0d4');
    sea.addColorStop(0.55, '#26a5b8');
    sea.addColorStop(1, '#137c9b');
    c.fillStyle = sea;
    c.fillRect(0, 0, w, h);

    for (let i = 0; i < (w * h) / 13000; i++) {
      const x = ((noise(i) * (w + 200) + time * (6 + noise(i + 5) * 8)) % (w + 200)) - 100;
      const y = noise(i + 80) * h;
      const wide = 12 + noise(i + 30) * 26;
      c.globalAlpha = 0.2 + Math.sin(time * 1.4 + i) * 0.13;
      line(c, '#fff', 3, [x, y], [x + wide / 2, y - 3], [x + wide, y]);
    }
    c.globalAlpha = 1;
    this.whale();

    // Shallow water around every island
    level.islands.forEach((island, i) => {
      const r = (island.kind === 'plant' ? 168 : 84) * s;
      const pulse = Math.sin(time * 1.6 + i) * 4 * s;
      dot(c, '#ffffff1c', spots[i].x, spots[i].y + 22 * s, r + 14 * s + pulse, (r + 14 * s + pulse) * 0.52);
      dot(c, '#8ff0e255', spots[i].x, spots[i].y + 22 * s, r, r * 0.5);
    });

    const order = level.islands.map((_, i) => i).sort((a, b) => spots[a].y - spots[b].y);
    level.cables.forEach((_, i) => this.cable(i));
    order.forEach((i) => {
      const island = level.islands[i];
      at(c, spots[i].x, spots[i].y, s, () => {
        const big = island.kind === 'plant';
        ground(c, big ? 138 : 66, island.kind === 'net');
        if (this.lure === i) at(c, 0, 4, 1.05, () => decoy(c, time));
        else at(c, 0, -6, big ? 1.12 : 1, () => builds[island.kind](c, time, this.end !== 'lost'));
      });
      this.label(island.name, spots[i], island.kind === 'plant');
    });
    this.splashes.forEach((p) => {
      if (p.age < 0) return;
      c.globalAlpha = 1 - p.age / 0.7;
      for (let k = 0; k < 7; k++) {
        const a = Math.PI + (k / 6) * Math.PI;
        dot(c, '#fff', p.x + Math.cos(a) * p.age * 70 * s, p.y + (Math.sin(a) * p.age * 120 + p.age ** 2 * 190) * s, 5 * s * (1 - p.age));
      }
      c.globalAlpha = 1;
    });
    this.walkers.forEach((walker, i) => this.attacker(walker, i));
  }

  private label(name: string, { x, y }: Spot, big: boolean) {
    const { ctx: c, scale: s } = this;
    const size = clamp(15 * s, 11.5, 17);
    c.font = `600 ${size}px "Public Sans", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(name).width + size;
    const ly = y + (big ? 74 : 44) * s + size * 0.4;
    box(c, '#0b3f52d9', x - w / 2, ly - size * 0.82, w, size * 1.6, size * 0.8);
    c.fillStyle = '#fff';
    c.fillText(name, x, ly + 0.5);
  }

  private cable(i: number) {
    const { ctx: c, scale: s, time } = this;
    const [a, b] = this.level.cables[i].map((k) => this.spots[k]);
    const cut = this.cuts[i];
    const trail = (from: number, to: number, drop: number, stroke: string, width: number) => {
      const points = Array.from({ length: 13 }, (_, k): [number, number] => {
        const t = from + ((to - from) * k) / 12;
        const p = this.along(a, b, t);
        const loose = drop ? Math.abs(t - from) : 0;
        return [p.x - (b.x - a.x) * loose * drop * 0.45, p.y + Math.min(1, loose * 5) * drop * 44 * s];
      });
      line(c, stroke, width, ...points);
    };
    if (cut !== null) {
      // Both halves swing down and sink.
      const k = clamp(cut / 0.45, 0, 1);
      c.globalAlpha = 1 - clamp((cut - 0.5) / 0.9, 0, 0.82);
      trail(0, 0.48, k, '#15323f', 5 * s);
      trail(1, 0.52, k, '#15323f', 5 * s);
      c.globalAlpha = 1;
      return;
    }
    const next = this.next.includes(i);
    trail(0, 1, 0, '#0b3f5240', 9 * s);
    trail(0, 1, 0, this.hot === i ? '#fff' : next ? '#ff5a4a' : '#15323f', (this.hot === i || next ? 7 : 5) * s);
    if (this.end !== 'lost') [0, 0.5].forEach((o) => {
      const t = (time * 0.32 + o + noise(i) * 0.5) % 1;
      const p = this.along(a, b, noise(i + 3) > 0.5 ? t : 1 - t);
      dot(c, '#ffe27a', p.x, p.y, 5 * s);
    });
  }

  private attacker(w: Walker, i: number) {
    const { ctx: c, scale: s, spots, time } = this;
    const a = spots[w.from];
    const b = spots[w.to];
    const k = w.k * w.k * (3 - 2 * w.k);
    const moving = w.k < 1;
    const p = moving ? this.along(a, b, k) : { x: b.x, y: b.y + 8 * s };
    // Two on one island stand side by side.
    const crowd = !moving && this.walkers.some((o, n) => n !== i && o.to === w.to && o.k === 1) ? (i ? 26 : -26) * s : 0;
    const mood = this.end === 'lost' ? 'glee' : this.end === 'won' ? 'stuck' : moving ? 'walk' : 'wait';
    const side = this.level.islands[w.to].kind === 'plant' ? -70 * s : 0;
    dot(c, '#0b3f5233', p.x + crowd + (moving ? 0 : side), p.y + 3 * s, 26 * s, 8 * s);
    at(c, p.x + crowd + (moving ? 0 : side), p.y, s * 1.12, () => robot(c, time + i * 0.8, mood, w.flip));
  }

  /** Something big swims past now and then. */
  private whale() {
    const { ctx: c, width: w, height: h, time, scale: s } = this;
    const t = (time + 6) % 34;
    if (t > 9 || this.still) return;
    const x = w * (0.22 + ((Math.floor((time + 6) / 34) * 0.37) % 0.6));
    const up = Math.sin((t / 9) * Math.PI) ** 0.6;
    at(c, x + t * 8, h * 0.93 + (1 - up) * 90 * s, s, () => {
      c.fillStyle = '#2b5f7d';
      c.beginPath();
      c.ellipse(0, 0, 92, 40, 0, Math.PI, 0);
      c.fill();
      dot(c, '#0b3f52', 62, -12, 4);
      dot(c, '#ffffff40', 0, 2, 118, 9);
      if (t > 2.5 && t < 6) for (let i = 0; i < 9; i++) {
        const k = (time * 0.9 + i / 9) % 1;
        dot(c, '#ffffffcc', 22 + (i - 4) * 5 * k, -40 - Math.sin(k * Math.PI * 0.8) * 52, 5 * (1 - k * 0.5));
      }
    });
  }
}

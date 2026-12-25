import type { Stop } from '@/content/roadTrip';
import { at, box, bush, minibus, pine, scenes } from './scenery';
import { blend, clamp, drawDusk, drawRoad, drawSky, lights, type Light } from './sky';

export type Hour = 'dawn' | 'day' | 'sunset' | 'night';
export const HOURS: Hour[] = ['dawn', 'day', 'sunset', 'night'];

/** The visitor's own time of day. */
export const hourNow = (): Hour => {
  const h = new Date().getHours();
  if (h >= 5 && h < 10) return 'dawn';
  if (h >= 10 && h < 17) return 'day';
  return h >= 17 && h < 20 ? 'sunset' : 'night';
};

export const HOUR_LIGHT: Record<Hour, Light> = {
  dawn: { ...lights.jimma, near: '#6b9a68', ground: '#7d9f56', edge: '#5f8144' },
  day: lights.idaho,
  sunset: { ...lights.sunnyvale, near: '#7e5a62', ground: '#8f7a4e', edge: '#6d5c3c' },
  night: lights.next,
};
export const HOUR_SUN: Record<Hour, [number, number]> = { dawn: [0.7, 0.6], day: [0.8, 0.24], sunset: [0.66, 0.84], night: [0.6, 1.2] };

/** For the pictures beside each job: the middle of the scene, and how many bags are on the roof by then. */
export const FRAME: Record<Stop['id'], [number, number]> = {
  jimma: [190, 1], addis: [90, 3], amsterdam: [-70, 7], idaho: [60, 12], lab: [20, 14], sunnyvale: [60, 16], next: [110, 16],
};

/** A small living picture of one stop. The minibus drives through it as the page scrolls. */
export class Postcard {
  protected ctx: CanvasRenderingContext2D;
  protected width = 0;
  protected height = 0;
  protected time = 0;
  protected roll = 0;
  protected bus = 0;
  private frame = 0;
  private last = 0;
  private started = false;
  private seen: IntersectionObserver;
  private sized: ResizeObserver;

  constructor(protected canvas: HTMLCanvasElement, protected still: boolean, private id: Stop['id'] = 'idaho') {
    this.ctx = canvas.getContext('2d')!;
    this.sized = new ResizeObserver(() => this.resize());
    this.sized.observe(canvas);
    // Only draws while it's on screen.
    this.seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      if (entry.isIntersecting) this.wake();
    }, { rootMargin: '80px' });
    this.seen.observe(canvas);
    document.fonts?.ready.then(() => this.wake());
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.frame = -1;
    this.seen.disconnect();
    this.sized.disconnect();
  }

  protected wake() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private resize() {
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    const density = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = this.width * density;
    this.canvas.height = this.height * density;
    this.ctx.setTransform(density, 0, 0, density, 0, 0);
    this.wake();
  }

  private tick = (now: number) => {
    this.frame = 0;
    const f = clamp((now - this.last) / 16.67, 0.3, 3);
    this.last = now;
    if (!this.still) this.time += f / 60;
    if (this.width) this.paint(f);
    if (!this.still) this.frame = requestAnimationFrame(this.tick);
  };

  /** How far the picture has travelled up the screen, from 0 to 1. */
  protected progress() {
    if (this.still) return 0.5;
    const box = this.canvas.getBoundingClientRect();
    return clamp((window.innerHeight - box.top) / (window.innerHeight + box.height), 0, 1);
  }

  protected paint(f: number) {
    const { ctx: c, width: w, height: h, time, id } = this;
    const [middle, bags] = FRAME[id];
    // On a wide footer the billboard stands to the right of the words.
    const aside = id === 'next' && w > 760 ? 290 : 0;
    const light = lights[id];
    const s = clamp(Math.min(h / 640, w / 620), 0.5, 1.15);
    const base = Math.round(h * 0.8);
    const span = w / s;
    const p = this.progress();
    const goal = clamp((p - 0.2) / 0.6, 0, 1);
    const before = this.bus;
    this.bus = this.started ? this.bus + (goal - this.bus) * (1 - 0.9 ** f) : goal;
    this.started = true;
    const speed = ((this.bus - before) * (span + 320)) / f;
    this.roll += (speed * f) / 19;

    const camera = middle - aside - span / 2 + (p - 0.5) * 150;
    drawSky(c, light, {
      width: w, height: h, base, scale: s, camera: camera + 1200, time, peaks: id === 'idaho' ? 1 : 0,
      sun: id === 'sunnyvale' ? { x: w * 0.76, y: base * 0.72, low: 1 } : { x: w * 0.76, y: base * 0.26, low: id === 'lab' ? 0.8 : 0 },
    });
    this.world(base, s, camera, () => {
      const [from, to, below] = [camera - 60, camera + span + 60, (h - base) / s + 8];
      box(c, light.ground, from, -6, to - from, below + 6);
      if (id !== 'next') scenes[id](c, time);
      drawDusk(c, light.night, from, to, below);
      if (id === 'next') scenes.next(c);
      drawRoad(c, from, to, below, light.edge);
      this.drive(camera - 160 + this.bus * (span + 320), 0, clamp(speed * 0.0035, -0.05, 0.05), light.night, bags, 1);
    });
  }

  /** Draws in the scene's own units, with the ground at 0. */
  protected world(base: number, s: number, camera: number, draw: () => void) {
    this.ctx.save();
    this.ctx.translate(0, base);
    this.ctx.scale(s, s);
    this.ctx.translate(-camera, 0);
    draw();
    this.ctx.restore();
  }

  protected drive(x: number, y: number, lean: number, night: number, bags: number, size: number) {
    at(this.ctx, x, 46 + y, size, () => {
      this.ctx.rotate(-lean);
      minibus(this.ctx, this.roll, night, bags, -lean * 60);
    });
  }
}

/** Where the trees stand behind the parked minibus, and their size. The small ones are bushes. */
export const TREES = [[0.03, 1.2], [0.075, 0.9], [0.12, 0.6], [0.36, 0.62], [0.41, 1.05], [0.445, 1.4], [0.485, 0.95], [0.72, 0.65], [0.78, 1.15], [0.815, 1.5], [0.86, 1], [0.93, 0.7], [0.985, 1.3]];

/** The landscape behind the name. It opens at the visitor's own time of day. */
export class Landscape extends Postcard {
  private light: Light;
  private from: Light;
  private fade = 1;
  private sun: [number, number];
  private x = -0.2;
  private y = 0;
  private vy = 0;
  private tilt = 0;
  private lean = 0;
  private stop = new AbortController();

  constructor(canvas: HTMLCanvasElement, still: boolean, private hour: Hour) {
    super(canvas, still);
    this.light = this.from = HOUR_LIGHT[hour];
    this.sun = [...HOUR_SUN[hour]];
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') this.lean = e.clientX / window.innerWidth - 0.5;
    }, { signal: this.stop.signal, passive: true });
  }

  destroy() {
    super.destroy();
    this.stop.abort();
  }

  setHour(hour: Hour) {
    if (hour === this.hour) return;
    this.hour = hour;
    this.from = this.light;
    this.fade = 0;
    this.wake();
  }

  hop() {
    if (this.y === 0 && !this.still) this.vy = -11;
  }

  protected paint(f: number) {
    const { ctx: c, width: w, height: h, time } = this;
    const instant = this.still;
    this.fade = instant ? 1 : Math.min(1, this.fade + 0.014 * f);
    this.light = blend(this.from, HOUR_LIGHT[this.hour], this.fade * this.fade * (3 - 2 * this.fade));
    HOUR_SUN[this.hour].forEach((v, i) => (this.sun[i] += (v - this.sun[i]) * (instant ? 1 : 1 - 0.95 ** f)));
    this.tilt += (this.lean - this.tilt) * (1 - 0.94 ** f);

    const wide = w > 760;
    const s = clamp(Math.min(h / 900, w / 1100), 0.54, 1.35);
    const base = Math.round(h - Math.max(128 * s, 108));
    const span = w / s;
    // The minibus rolls in and parks.
    const rest = wide ? 0.6 : 0.5;
    const before = this.x;
    this.x += (rest - this.x) * (instant ? 1 : 1 - 0.972 ** f);
    const speed = instant ? 0 : ((this.x - before) * span) / f;
    this.roll += (speed * f) / 19;
    if (this.vy || this.y) {
      this.y += this.vy * f;
      this.vy += 0.72 * f;
      if (this.y >= 0) this.y = this.vy = 0;
    }
    const scrolled = instant ? 0 : window.scrollY;
    const camera = this.tilt * 46 + scrolled * 0.08;

    drawSky(c, this.light, {
      width: w, height: h, base, scale: s, camera: camera * 2.2 + 640, time, peaks: 0.92,
      sun: { x: this.sun[0] * w, y: this.sun[1] * base, low: this.hour === 'sunset' ? 1 : 0 },
    });
    if (this.light.night > 0.15) {
      // Keeps the words readable over a bright horizon.
      const shade = c.createLinearGradient(0, 0, w * (wide ? 0.62 : 1), 0);
      shade.addColorStop(0, `rgba(16, 12, 52, ${wide ? 0.5 : 0.38})`);
      shade.addColorStop(1, `rgba(16, 12, 52, ${wide ? 0 : 0.38})`);
      c.fillStyle = shade;
      c.fillRect(0, 0, w, base);
    }
    this.world(base, s, camera, () => {
      const [from, to, below] = [camera - 60, camera + span + 60, (h - base) / s + 8];
      box(c, this.light.ground, from, -6, to - from, below + 6);
      for (const [place, size] of TREES) at(c, place * span, 0, size, () => (size > 0.75 ? pine(c) : bush(c)));
      drawDusk(c, this.light.night, from, to, below);
      drawRoad(c, from, to, below, this.light.edge);
      this.drive(this.x * span, this.y, clamp(speed * 0.0035, -0.05, 0.05), this.light.night, 16, 1);
    });
  }
}

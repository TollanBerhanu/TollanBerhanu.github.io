import { coffeeAt, cowAt, pickups, rain, roadEnd, seas, stops } from '@/content/roadTrip';
import { at, boat, box, coffeeStand, cow, cyclist, dot, line, minibus, poly, scenes, sign } from './scenery';
import { blend, clamp, drawDusk, drawRoad, drawSky, lights, noise, type Light } from './sky';

const FINISH = stops[stops.length - 1].x - 60;
/** Seconds that a cup of coffee lasts. */
const BUZZ = 9;
const WET: Light = { top: '#6d8494', bottom: '#b9c6c9', far: '#91a5a8', near: '#6f9080', ground: '#5b8757', edge: '#466f45', night: 0.1 };

/** The fastest trip so far, and where the minibus was at every tenth of a second of it. */
interface Best { time: number; path: [number, number][] }
const KEY = 'road-trip-best';
const readBest = (): Best | null => {
  try {
    const best = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return typeof best?.time === 'number' && Array.isArray(best.path) ? best : null;
  } catch {
    return null;
  }
};

export type Key = 'left' | 'right' | 'hop';
export interface RoadState {
  x: number;
  /** The stop that's close by, or null between stops. */
  stop: number | null;
  skills: string[];
  /** Waiting behind the cow. */
  blocked: boolean;
  /** Whether there's a coffee to be had here. */
  coffee: boolean;
  /** Seconds left of the last one. */
  buzz: number;
  /** Seconds on the road, or null when this trip isn't being timed. */
  time: number | null;
  best: number | null;
  /** Set at the end of a timed trip. */
  result: 'record' | 'slower' | null;
}

export class Road {
  private ctx: CanvasRenderingContext2D;
  private stop = new AbortController();
  private width = 0;
  private height = 0;
  private scale = 1;
  private x = 400;
  private vx = 0;
  private y = 0;
  private vy = 0;
  private lean = 0;
  private roll = 0;
  private facing = 1;
  private camera = 0;
  private time = 0;
  private frame = 0;
  private last = 0;
  private goal: number | null = null;
  private keys = new Set<Key>();
  private skills: string[] = [];
  private pops: { x: number; y: number; name: string; age: number }[] = [];
  /** Seconds since the cow was asked to move, or null while it stands there. */
  private cowLeft: number | null = null;
  private beep = 0;
  private birds = Array.from({ length: 7 }, (_, i) => ({ x: 1050 + i * 34, y: 0, up: 0 }));
  private sound?: AudioContext;
  private told = '';
  private cup: 'waiting' | 'stopping' | 'pouring' | 'had' = 'waiting';
  private cupFor = 0;
  private buzz = 0;
  private clock = 0;
  /** A trip counts from the first turn of the wheels, as long as nobody jumps ahead on the map. */
  private timed: 'ready' | 'going' | 'over' | 'void' = 'ready';
  private best = readBest();
  private path: [number, number][] = [];
  private result: RoadState['result'] = null;
  private sparks: { x: number; y: number; vx: number; vy: number; age: number; color: string }[] = [];
  private party = 0;

  constructor(private canvas: HTMLCanvasElement, private still: boolean, private onChange: (state: RoadState) => void) {
    this.ctx = canvas.getContext('2d')!;
    const { signal } = this.stop;
    window.addEventListener('resize', () => this.resize(), { signal });
    window.addEventListener('blur', () => this.keys.clear(), { signal });
    document.addEventListener('visibilitychange', () => {
      this.keys.clear();
      this.wake();
    }, { signal });
    document.fonts?.ready.then(() => this.wake());
    this.resize();
    this.tell();
  }

  destroy() {
    this.stop.abort();
    cancelAnimationFrame(this.frame);
    this.frame = -1;
    this.sound?.close();
  }

  press(key: Key, down: boolean) {
    if (!down) {
      this.keys.delete(key);
      return;
    }
    if (key === 'hop') {
      if (this.y === 0) this.vy = -14.5;
    } else {
      this.goal = null;
      if (this.still) this.step(key === 'right' ? 1 : -1);
      else this.keys.add(key);
    }
    this.wake();
  }

  /** Back to Jimma with an empty roof. */
  restart() {
    this.keys.clear();
    this.goal = null;
    this.x = 400;
    this.vx = this.y = this.vy = this.buzz = this.clock = this.party = 0;
    this.facing = 1;
    this.skills = [];
    this.cowLeft = null;
    this.cup = 'waiting';
    this.timed = 'ready';
    this.path = [];
    this.result = null;
    this.birds.forEach((b) => (b.up = 0));
    this.wake();
  }

  /** Stops for coffee, which makes the minibus faster for a while. */
  drink() {
    if (this.cup !== 'waiting' || Math.abs(this.x - coffeeAt) > 360) return;
    this.cup = 'stopping';
    this.goal = null;
    this.keys.clear();
    if (this.still) {
      this.cup = 'had';
      this.buzz = BUZZ;
    }
    this.wake();
  }

  /** Drives to a stop by itself. */
  visit(index: number) {
    this.keys.clear();
    if (this.timed !== 'over') this.timed = 'void';
    if (this.cup === 'stopping' || this.cup === 'pouring') this.cup = 'waiting';
    if (stops[index].x > cowAt && this.cowLeft === null) this.cowLeft = 0;
    if (this.still) {
      this.x = stops[index].x - 60;
      this.camera = this.cameraFor();
      this.skills = [...new Set([...this.skills, ...pickups.filter(([, x]) => x < this.x).map(([name]) => name)])];
    } else this.goal = stops[index].x - 60;
    this.wake();
  }

  honk() {
    this.beep = 1;
    if (this.cowLeft === null && Math.abs(this.x - cowAt) < 520) this.cowLeft = 0;
    this.birds.forEach((b, i) => {
      if (Math.abs(this.x - b.x) < 900 && !b.up) b.up = 0.01 + i * 0.012;
    });
    try {
      this.sound ??= new AudioContext();
      const { currentTime: t } = this.sound;
      [392, 494].forEach((pitch) => {
        const tone = this.sound!.createOscillator();
        const volume = this.sound!.createGain();
        tone.type = 'square';
        tone.frequency.value = pitch;
        volume.gain.setValueAtTime(0.035, t);
        volume.gain.setValueAtTime(0, t + 0.09);
        volume.gain.setValueAtTime(0.035, t + 0.14);
        volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
        tone.connect(volume).connect(this.sound!.destination);
        tone.start(t);
        tone.stop(t + 0.35);
      });
    } catch {
      // No sound here. The honk still shows.
    }
    this.wake();
  }

  /** With reduced motion the arrow keys go from stop to stop. */
  private step(direction: number) {
    const now = stops.reduce((best, s, i) => (Math.abs(s.x - this.x) < Math.abs(stops[best].x - this.x) ? i : best), 0);
    const at = this.x < stops[0].x - 100 && direction > 0 ? -1 : now;
    this.visit(clamp(at + direction, 0, stops.length - 1));
  }

  private resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    const density = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = this.width * density;
    this.canvas.height = this.height * density;
    this.ctx.setTransform(density, 0, 0, density, 0, 0);
    this.scale = clamp(Math.min(this.height / 860, this.width / 900), 0.56, 1.25);
    this.camera = this.cameraFor();
    this.wake();
  }

  private cameraFor() {
    const span = this.width / this.scale;
    return clamp(this.x - span * (this.width > 760 ? 0.44 : 0.4), 0, Math.max(0, roadEnd - span + 260));
  }

  private wake() {
    if (this.frame || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (document.hidden) return;
    const f = clamp((now - this.last) / 16.67, 0.3, 3);
    this.last = now;
    this.move(f);
    this.draw();
    this.tell();
    const busy = this.y !== 0 || this.vy !== 0 || this.beep > 0 || (this.cowLeft !== null && this.cowLeft < 3) || this.pops.length > 0;
    if (!this.still || busy) this.frame = requestAnimationFrame(this.tick);
  };

  private move(f: number) {
    this.time += this.still ? 0 : f / 60;
    let push = (this.keys.has('right') ? 1 : 0) - (this.keys.has('left') ? 1 : 0);
    this.buzz = Math.max(0, this.buzz - f / 60);
    let top = this.buzz ? 18.5 : 12.5;
    if (this.cup === 'stopping' || this.cup === 'pouring') {
      push = 0;
      this.vx += ((coffeeAt + 195 - this.x) * 0.09 - this.vx) * 0.2 * f;
      if (this.cup === 'stopping' && Math.abs(coffeeAt + 195 - this.x) < 12) {
        this.cup = 'pouring';
        this.cupFor = 0;
      }
      this.cupFor += f / 60;
      if (this.cup === 'pouring' && this.cupFor > 1) {
        this.cup = 'had';
        this.buzz = BUZZ;
        this.pops.push({ x: this.x, y: 0, name: 'Coffee!', age: 0 });
      }
    }
    if (this.goal !== null) {
      const away = this.goal - this.x;
      push = Math.sign(away);
      top = clamp(Math.abs(away) * 0.045, 1.5, 46);
      if (Math.abs(away) < 8) {
        this.goal = null;
        push = 0;
      }
    }
    this.vx += push * (this.goal === null ? (this.buzz ? 0.62 : 0.42) : 1.6) * f;
    if (!push) this.vx *= 0.93 ** f;
    this.vx = clamp(this.vx, -top, top);
    if (Math.abs(this.vx) < 0.05) this.vx = 0;
    if (push) this.facing = push;
    this.lean += (clamp(this.vx * 0.0035, -0.05, 0.05) - this.lean) * 0.1 * f;

    this.x = clamp(this.x + this.vx * f, 120, roadEnd);
    if (this.cowLeft === null && this.x > cowAt - 190 && this.x < cowAt) {
      this.x = cowAt - 190;
      this.vx = Math.min(0, this.vx);
    }
    if (this.cowLeft !== null) this.cowLeft += f / 60;
    this.roll += (this.vx * f) / 19;

    if (this.vy || this.y) {
      this.y += this.vy * f;
      this.vy += 0.72 * f;
      if (this.y >= 0) this.y = this.vy = 0;
    }
    this.keepTime(f / 60);
    this.camera += (this.cameraFor() - this.camera) * (1 - 0.88 ** f);
    this.beep = Math.max(0, this.beep - 0.035 * f);
    this.birds.forEach((b) => {
      if (b.up) b.up += 0.016 * f;
    });

    for (const [name, px, py] of pickups) {
      if (this.skills.includes(name) || Math.abs(px - this.x) > 118) continue;
      const roof = this.y - 104;
      if (-py < roof - 34 && this.goal === null) continue;
      this.skills = [...this.skills, name];
      this.pops.push({ x: px, y: -py, name, age: 0 });
    }
    this.pops.forEach((p) => (p.age += f / 60));
    this.pops = this.pops.filter((p) => p.age < 1.1);
  }

  private keepTime(seconds: number) {
    if (this.timed === 'ready' && Math.abs(this.vx) > 0.5 && !this.still) this.timed = 'going';
    if (this.timed === 'going') {
      this.clock += seconds;
      while (this.path.length < this.clock * 10) this.path.push([Math.round(this.x), Math.round(this.y)]);
      if (this.x >= FINISH) {
        this.timed = 'over';
        this.result = !this.best || this.clock < this.best.time ? 'record' : 'slower';
        this.party = this.result === 'record' ? 7 : 3;
        if (this.result === 'record') {
          this.best = { time: this.clock, path: this.path };
          try {
            localStorage.setItem(KEY, JSON.stringify(this.best));
          } catch {
            // Private windows can't keep it. It still counts until the page closes.
          }
        }
      }
    }
    // Fireworks for whoever makes it to the end
    if (this.party > 0) {
      const before = this.party;
      this.party -= seconds;
      if (Math.floor(before * 2.2) !== Math.floor(this.party * 2.2)) {
        const x = this.x + (Math.random() - 0.4) * 900;
        const y = -380 - Math.random() * 260;
        const color = ['#ffd45c', '#ff7d5c', '#7fd8ff', '#8fe0b8', '#ff9dbb'][Math.floor(Math.random() * 5)];
        for (let i = 0; i < 46; i++) {
          const a = (i / 46) * Math.PI * 2;
          const force = 150 + Math.random() * 190;
          this.sparks.push({ x, y, vx: Math.cos(a) * force, vy: Math.sin(a) * force, age: 0, color });
        }
      }
    }
    this.sparks.forEach((p) => {
      p.age += seconds;
      p.x += p.vx * seconds;
      p.y += p.vy * seconds;
      p.vx *= 0.975;
      p.vy = p.vy * 0.975 + 90 * seconds;
    });
    this.sparks = this.sparks.filter((p) => p.age < 1.5);
  }

  private tell() {
    const index = stops.findIndex((s) => Math.abs(s.x - this.x) < 560);
    const state: RoadState = {
      x: this.x,
      stop: index < 0 ? null : index,
      skills: this.skills,
      blocked: this.cowLeft === null && this.x > cowAt - 260 && this.x < cowAt,
      coffee: this.cup === 'waiting' && Math.abs(this.x - coffeeAt) < 240,
      buzz: Math.ceil(this.buzz),
      time: this.timed === 'void' ? null : this.clock,
      best: this.best?.time ?? null,
      result: this.result,
    };
    const key = `${Math.round(this.x / 24)}|${state.stop}|${this.skills.length}|${state.blocked}|${state.coffee}|${state.buzz}|${this.timed}|${Math.floor(this.clock * 10)}`;
    if (key === this.told) return;
    this.told = key;
    this.onChange(state);
  }

  // --------------------------------------------------------------- drawing

  private light() {
    const ahead = stops.findIndex((stop) => stop.x > this.x);
    const i = ahead < 0 ? stops.length - 1 : Math.max(1, ahead);
    const a = stops[i - 1];
    const b = stops[i];
    const t = this.x >= stops[stops.length - 1].x ? 1 : clamp((this.x - a.x) / (b.x - a.x), 0, 1);
    return blend(blend(lights[a.id], lights[b.id], t), WET, this.wet() * 0.8);
  }

  /** How hard it's raining where the minibus is, from 0 to 1. */
  private wet() {
    return clamp((this.x - rain.from) / rain.edge, 0, 1) * clamp((rain.to - this.x) / rain.edge, 0, 1);
  }

  private draw() {
    const { ctx: c, width: w, height: h, scale: s, time } = this;
    const light = this.light();
    const { ground, edge, night } = light;
    const base = Math.round(h * (w > 760 ? 0.74 : 0.7));
    // The sun crosses the sky as the trip goes on, then the moon takes over.
    const arc = clamp((this.camera / roadEnd) * 1.13, 0, 1);
    drawSky(c, light, {
      width: w,
      height: h,
      base,
      scale: s,
      camera: this.camera,
      time,
      // Mountains rise around Idaho. Everywhere else has rolling hills.
      peaks: clamp(1 - Math.abs(this.x - 7760) / 1500, 0, 1),
      sun: { x: w * (0.62 + arc * 0.28), y: base * (0.62 - Math.sin(arc * Math.PI) * 0.42) + arc ** 6 * base * 0.6, low: arc },
      haze: this.wet(),
    });

    c.save();
    c.translate(0, base);
    c.scale(s, s);
    c.translate(-this.camera, 0);
    const from = this.camera - 200;
    const to = this.camera + w / s + 200;
    const below = (h - base) / s + 10;

    box(c, ground, from, -6, to - from, below + 6);
    this.wires();
    stops.forEach((stop) => {
      if (stop.id === 'next' || stop.x + 1500 < from || stop.x - 900 > to) return;
      c.save();
      c.translate(stop.x, 0);
      scenes[stop.id](c, time);
      at(c, -420, 12, 1, () => sign(c, stop.place));
      c.restore();
    });
    drawDusk(c, night, from, to, below);
    const end = stops[stops.length - 1];
    if (end.x - 900 < to) at(c, end.x, 0, 1, () => scenes.next(c));

    drawRoad(c, from, to, below, edge);
    this.water(from, to, below, night);
    if (Math.abs(coffeeAt - this.x) < 1800) at(c, coffeeAt, 4, 1.16, () => coffeeStand(c, time, this.cup === 'pouring'));
    if (Math.abs(cowAt - this.x) < 1800) this.drawCow();
    // A cyclist keeps going round the same few streets.
    const ride = 4460 + ((time * 95) % 1380);
    if (ride > from && ride < to) at(c, ride, 26, 1.1, () => cyclist(c, time));
    this.floating(night);
    this.ghost();
    this.bus(night);
    this.sparks.forEach((p) => {
      c.globalAlpha = clamp(1.5 - p.age, 0, 1);
      dot(c, p.color, p.x, p.y, 5 - p.age * 2);
    });
    c.globalAlpha = 1;
    c.restore();
    this.pour(base);
  }

  /** Your best trip, driving next to you. */
  private ghost() {
    if (this.timed !== 'going' || !this.best) return;
    const { ctx: c } = this;
    const k = this.clock * 10;
    const a = this.best.path[Math.floor(k)];
    const b = this.best.path[Math.floor(k) + 1];
    if (!a || !b || Math.abs(a[0] - this.x) > 2400) return;
    const t = k - Math.floor(k);
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    c.globalAlpha = 0.34;
    at(c, x, 34 + y, 0.94, () => minibus(c, x / 19, 0, 0, 0));
    c.globalAlpha = 0.8;
    c.font = '700 17px "Public Sans", sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    if (Math.abs(x - this.x) > 150) c.fillText('Your best', x, y - 92);
    c.globalAlpha = 1;
  }

  /** Rain, on the whole screen and bouncing off the road. */
  private pour(base: number) {
    const wet = this.wet();
    if (wet < 0.02) return;
    const { ctx: c, width: w, height: h, scale: s, time, vx } = this;
    const slant = 0.16 + vx * 0.022;
    c.lineCap = 'round';
    for (let layer = 0; layer < 2; layer++) {
      c.strokeStyle = layer ? '#e6f3ff99' : '#dcecf755';
      c.lineWidth = (layer ? 2.4 : 1.5) * s;
      c.beginPath();
      const n = Math.round((w / 6) * wet);
      for (let i = 0; i < n; i++) {
        const speed = (layer ? 1500 : 1000) * (0.8 + noise(i) * 0.4);
        const y = ((noise(i + 7) * h + time * speed) % (h + 80)) - 60;
        const across = noise(i + 31 + layer * 90) * (w + 400) - y * slant - this.camera * s * (layer ? 1 : 0.6);
        const x = (((across % (w + 200)) + w + 200) % (w + 200)) - 100;
        const long = (layer ? 34 : 22) * s;
        c.moveTo(x, y);
        c.lineTo(x - long * slant, y + long);
      }
      c.stroke();
    }
    c.strokeStyle = '#eef7ffaa';
    c.lineWidth = 2 * s;
    for (let i = 0; i < 34 * wet; i++) {
      const k = (time * 2.4 + noise(i)) % 1;
      const turn = Math.floor(time * 2.4 + noise(i));
      const place = noise(i * 3 + turn) * 3000 - this.camera;
      const x = (((place % 3000) + 3000) % 3000) * s;
      const y = base + (18 + noise(i + turn * 7) * 50) * s;
      c.globalAlpha = 1 - k;
      c.beginPath();
      c.ellipse(x, y, k * 15 * s, k * 5 * s, 0, 0, 7);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  private water(from: number, to: number, below: number, night: number) {
    const { ctx: c, time } = this;
    seas.forEach(([a, b]) => {
      if (b < from || a > to) return;
      box(c, '#8fcbe2', a, -8, b - a, 30);
      box(c, '#3d92bd', a, 6, b - a, below);
      box(c, '#2b7aa8', a, 74, b - a, below);
      for (let row = 0; row < 6; row++) {
        for (let x = a + 24 + ((row * 53) % 90); x < b - 60; x += 128) {
          const shift = Math.sin(time * 1.3 + row + x) * 9;
          line(c, row < 2 ? '#ffffff66' : '#ffffff38', 4, [x + shift, 22 + row * 34], [x + 34 + shift, 22 + row * 34]);
        }
      }
      // Stone piers where the road meets the water
      [[a - 34, 0], [b - 6, 1]].forEach(([x]) => {
        box(c, '#8b8579', x, 6, 40, below);
        box(c, '#b5ae9f', x, 6, 40, 9);
      });
      const bx = clamp(this.x, a + 156, b - 156);
      const bob = Math.sin(time * 2) * 3;
      at(c, bx, 38 + bob, 1, () => boat(c));
      box(c, night > 0.5 ? '#1f5c86' : '#3d92bd', bx - 170, 78 + bob * 0.3, 340, 24, 12);
    });
  }

  /** Birds on a wire between Jimma and the cow. They leave when you honk. */
  private wires() {
    const { ctx: c, time } = this;
    [940, 1360].forEach((x) => {
      box(c, '#6b4a2f', x - 5, -250, 10, 256);
      box(c, '#6b4a2f', x - 34, -238, 68, 8);
    });
    c.strokeStyle = '#3a3f4c';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(940, -238);
    c.quadraticCurveTo(1150, -206, 1360, -238);
    c.stroke();
    this.birds.forEach((b, i) => {
      const sag = -238 + 32 * (1 - ((b.x - 1150) / 210) ** 2) * 0.5;
      const x = b.x + b.up * (220 + i * 60);
      const y = sag - 7 - b.up * (300 + i * 40);
      if (b.up > 4) return;
      const flap = b.up ? Math.sin(time * 22 + i) * 9 : 0;
      dot(c, '#23262f', x, y, 9, 6.5);
      dot(c, '#23262f', x + 8, y - 5, 5);
      poly(c, '#f0a63a', [x + 12, y - 6], [x + 19, y - 4], [x + 12, y - 2]);
      if (b.up) poly(c, '#3a3f4c', [x - 6, y - 2], [x + 5, y - 2], [x - 4, y - 14 - flap]);
      else poly(c, '#23262f', [x - 6, y - 3], [x - 17, y + 4], [x - 4, y + 3]);
    });
  }

  private drawCow() {
    const { ctx: c, time } = this;
    const gone = this.cowLeft === null ? 0 : clamp(this.cowLeft / 2.2, 0, 1);
    const ease = gone * gone * (3 - 2 * gone);
    at(c, cowAt + ease * 150, 50 - ease * 46, 1.25 - ease * 0.35, () => cow(c, gone > 0 && gone < 1 ? time * 9 : 0));
  }

  private floating(night: number) {
    const { ctx: c, time } = this;
    c.font = '700 21px "Public Sans", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const tag = (name: string, x: number, y: number) => {
      const w = c.measureText(name).width + 34;
      box(c, '#0003', x - w / 2 + 3, y - 15, w, 38, 19);
      box(c, '#fff', x - w / 2, y - 19, w, 38, 19);
      box(c, '#ffd23f', x - w / 2 + 3, y - 16, w - 6, 32, 16);
      c.fillStyle = '#15161c';
      c.fillText(name, x, y + 1);
    };
    for (const [name, x, y] of pickups) {
      if (this.skills.includes(name)) continue;
      const py = 30 - y - 34 + Math.sin(time * 2.4 + x) * 5;
      if (night > 0.3) dot(c, '#ffd23f22', x, py, 90, 50);
      tag(name, x, py);
    }
    this.pops.forEach((p) => {
      c.globalAlpha = 1 - p.age / 1.1;
      tag(p.name, this.x, -170 - p.age * 90);
      c.globalAlpha = 1;
    });
  }

  private bus(night: number) {
    const { ctx: c, time } = this;
    const sea = seas.find(([a, b]) => this.x > a + 40 && this.x < b - 40);
    const bob = sea ? Math.sin(time * 2) * 3 - 4 : 0;
    const shake = Math.abs(this.vx) > 1 ? Math.sin(time * 30) * 0.8 : 0;
    c.save();
    c.translate(this.x, 46 + this.y + bob + shake);
    if (this.y < 0) dot(c, '#0003', 0, -this.y, 90, 7);
    c.scale(this.facing, 1);
    c.rotate(-this.lean * this.facing + (sea ? Math.sin(time * 1.6) * 0.012 : 0));
    // A trail behind anyone who has had a coffee
    if (this.buzz && Math.abs(this.vx) > 13) for (let i = 0; i < 5; i++) line(c, '#ffffffa0', 4, [-124 - ((time * 900 + i * 61) % 90), -18 - i * 19], [-176 - ((time * 900 + i * 61) % 90) - i * 6, -18 - i * 19]);
    minibus(c, this.roll * this.facing, night, this.skills.length, -this.lean * 60 * this.facing);
    if (this.buzz) for (let i = 0; i < 3; i++) {
      const k = (time * 0.9 + i / 3) % 1;
      c.globalAlpha = (1 - k) * 0.7;
      dot(c, '#fff', 64 - k * 34, -100 - k * 52, 5 + k * 10);
      c.globalAlpha = 1;
    }
    if (this.wet() > 0.15) {
      // Wipers
      const sweep = Math.sin(time * 6) * 0.5;
      line(c, '#1b1d24', 3.5, [82, -58], [82 - Math.cos(1.05 + sweep) * 34, -58 - Math.sin(1.05 + sweep) * 34]);
    }
    if (this.beep > 0) {
      c.globalAlpha = this.beep;
      [24, 40, 56].forEach((r) => {
        c.strokeStyle = '#fff';
        c.lineWidth = 5;
        c.beginPath();
        c.arc(112, -44, r * (1.6 - this.beep * 0.6), -0.6, 0.6);
        c.stroke();
      });
      c.globalAlpha = 1;
    }
    c.restore();
  }
}

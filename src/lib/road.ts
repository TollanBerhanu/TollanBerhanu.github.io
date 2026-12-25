import { cowAt, pickups, roadEnd, seas, stops } from '@/content/roadTrip';
import { at, boat, box, cow, dot, line, minibus, poly, scenes, sign } from './scenery';
import { blend, clamp, drawDusk, drawRoad, drawSky, lights } from './sky';

export type Key = 'left' | 'right' | 'hop';
export interface RoadState {
  x: number;
  /** The stop that's close by, or null between stops. */
  stop: number | null;
  skills: string[];
  /** Waiting behind the cow. */
  blocked: boolean;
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

  /** Drives to a stop by itself. */
  visit(index: number) {
    this.keys.clear();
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
    let top = 12.5;
    if (this.goal !== null) {
      const away = this.goal - this.x;
      push = Math.sign(away);
      top = clamp(Math.abs(away) * 0.045, 1.5, 46);
      if (Math.abs(away) < 8) {
        this.goal = null;
        push = 0;
      }
    }
    this.vx += push * (this.goal === null ? 0.42 : 1.6) * f;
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

  private tell() {
    const index = stops.findIndex((s) => Math.abs(s.x - this.x) < 560);
    const state: RoadState = {
      x: this.x,
      stop: index < 0 ? null : index,
      skills: this.skills,
      blocked: this.cowLeft === null && this.x > cowAt - 260 && this.x < cowAt,
    };
    const key = `${Math.round(this.x / 24)}|${state.stop}|${this.skills.length}|${state.blocked}`;
    if (key === this.told) return;
    this.told = key;
    this.onChange(state);
  }

  // --------------------------------------------------------------- drawing

  private light() {
    const i = clamp(stops.findIndex((stop) => stop.x > this.x), 1, stops.length - 1);
    const a = stops[i - 1];
    const b = stops[i];
    const t = this.x >= stops[stops.length - 1].x ? 1 : clamp((this.x - a.x) / (b.x - a.x), 0, 1);
    return blend(lights[a.id], lights[b.id], t);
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
    if (Math.abs(cowAt - this.x) < 1800) this.drawCow();
    this.floating(night);
    this.bus(night);
    c.restore();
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
    minibus(c, this.roll * this.facing, night, this.skills.length, -this.lean * 60 * this.facing);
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

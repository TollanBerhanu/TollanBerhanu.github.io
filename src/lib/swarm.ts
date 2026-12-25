/**
 * A few thousand dots that treat the page's text as solid.
 *
 * Any element marked with `data-solid` becomes an obstacle, one box per line of
 * text, so the dots flow around the words and can pile up on them. Nothing here
 * knows about React: components/Playground.tsx owns the controls.
 */

export type Mode = 'sand' | 'drift' | 'hole' | 'storm' | 'write';

export interface Palette {
  name: string;
  ground: string;
  ink: string;
  /** Streak colors for fast dots, from fast to fastest. */
  heat: [string, string];
}

export const PALETTES: Palette[] = [
  { name: 'Black', ground: '#121212', ink: '#f4f1e6', heat: ['#ff6a45', '#ffd400'] },
  { name: 'Yellow', ground: '#ffd400', ink: '#14120a', heat: ['#e0230a', '#ffffff'] },
  { name: 'Blue', ground: '#1b36f5', ink: '#ffffff', heat: ['#ffd400', '#ff9bd2'] },
  { name: 'Red', ground: '#ff5533', ink: '#1c0a06', heat: ['#ffffff', '#ffe14d'] },
];

export interface SwarmOptions {
  /** Draw a still picture and never animate. */
  still: boolean;
  /** The control bar, which is solid too. */
  dock: HTMLElement;
  /** True when the page hides the dots completely, so there's no need to move them. */
  covered?: () => boolean;
  /** Called the first time someone pokes the dots. */
  onPoke?: () => void;
}

/** One line of text. `top` and `bottom` are page coordinates unless `fixed`. */
interface Line {
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** Lines of the same block share a number. */
  block: number;
  blockTop: number;
  blockBottom: number;
  fixed: boolean;
  /** The control bar reaches past the bottom of the screen, so dots can't leave that way. */
  floor: boolean;
}

/** Distance from a point inside a line to each way out of its block. */
interface Exits {
  left: number;
  right: number;
  up: number;
  down: number;
  nearest: number;
  line: Line;
}

const CELL = 10;
const FAR = -1e4;
const ASLEEP = 12;
/** Grains that fit in one cell of a sand pile. */
const GRAINS = 3;
const TAU = Math.PI * 2;
const INTERACTIVE = 'a, button, input, form, p, li, h1, h2, h3, [data-dock], .sheet, .flavors';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rand = Math.random;

export class Swarm {
  private ctx: CanvasRenderingContext2D;
  private stop = new AbortController();
  private observer: ResizeObserver;

  private width = 0;
  private height = 0;
  private count = 0;
  /** How many dots are simulated. Drops on slow devices. */
  private active = 0;

  private x = new Float32Array(0);
  private y = new Float32Array(0);
  private vx = new Float32Array(0);
  private vy = new Float32Array(0);
  private homeX = new Float32Array(0);
  private homeY = new Float32Array(0);
  private wordX = new Float32Array(0);
  private wordY = new Float32Array(0);
  /** A fixed random number per dot, so each behaves a little differently. */
  private seed = new Float32Array(0);
  private hidden = new Uint8Array(0);
  /** Frames a grain of sand has been at rest. */
  private rest = new Uint8Array(0);

  private cols = 0;
  private rows = 0;
  private crowd = new Uint16Array(0);
  private mask = new Int16Array(0);
  private lines: Line[] = [];
  private visible: Line[] = [];

  private mode: Mode = 'sand';
  private palette = PALETTES[0];
  private word = '';
  private paused = false;
  private frame = 0;
  private last = 0;
  private time = 0;
  private scrollY = window.scrollY;
  /** Frames since anything last disturbed the dots. */
  private calm = 0;
  /** 1 while dots swell in waves, 0 while they keep one size. */
  private swell = 0;
  private slowness = 0;
  private samples = 0;

  private pointer = { x: FAR, y: FAR, vx: 0, vy: 0, held: 0 };
  private hole = { x: 0, y: 0 };
  private bursts: { x: number; y: number; radius: number; reach: number; power: number }[] = [];

  constructor(private canvas: HTMLCanvasElement, private options: SwarmOptions) {
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    this.listen();
    this.observer = new ResizeObserver(() => this.measure());
    this.observer.observe(document.body);
    document.fonts?.ready.then(() => {
      this.measure();
      if (this.mode === 'write') this.spell();
    });
    if (options.still) this.settle();
    else this.wake();
  }

  destroy() {
    this.stop.abort();
    this.observer.disconnect();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.paused = true;
  }

  setMode(mode: Mode) {
    this.mode = mode;
    if (mode === 'write') this.spell();
    if (mode === 'hole') this.hole = { x: this.width / 2, y: this.height * 0.45 };
    this.wake();
  }

  setWord(word: string) {
    this.word = word;
    if (this.mode === 'write') this.spell();
    this.wake();
  }

  setPalette(palette: Palette) {
    this.palette = palette;
    if (!this.frame) this.draw();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    } else this.wake();
  }

  burst(x: number, y: number, power: number) {
    const reach = Math.max(320, Math.min(this.width, this.height) * 0.8);
    this.bursts = [...this.bursts.slice(-4), { x, y, radius: 4, reach, power }];
    this.wake();
  }

  // ---------------------------------------------------------------- setup

  private resize() {
    const width = window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;
    // A phone's address bar sliding away moves the control bar, but isn't worth a reset.
    if (width === this.width && Math.abs(height - this.height) < 90) {
      this.measure();
      return;
    }
    this.width = width;
    this.height = height;
    const density = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = width * density;
    this.canvas.height = height * density;
    this.ctx.setTransform(density, 0, 0, density, 0, 0);

    const count = Math.round(clamp((width * height) / 180, 1100, 10000));
    if (count !== this.count) this.allocate(count);
    this.layHomes();

    this.cols = Math.ceil(width / CELL) + 2;
    this.rows = Math.ceil(height / CELL) + 2;
    this.crowd = new Uint16Array(this.cols * this.rows);
    this.mask = new Int16Array(this.cols * this.rows);
    this.measure();
    if (this.mode === 'write') this.spell();
  }

  private allocate(count: number) {
    const before = { count: this.count, x: this.x, y: this.y };
    const make = () => new Float32Array(count);
    this.x = make();
    this.y = make();
    this.vx = make();
    this.vy = make();
    this.homeX = make();
    this.homeY = make();
    this.wordX = make();
    this.wordY = make();
    this.seed = make();
    this.hidden = new Uint8Array(count);
    this.rest = new Uint8Array(count);
    for (let i = 0; i < count; i++) {
      this.seed[i] = rand();
      if (before.count) {
        this.x[i] = before.x[i % before.count];
        this.y[i] = before.y[i % before.count];
      } else [this.x[i], this.y[i]] = i < count * 0.72 ? this.dune(count * 0.72) : [rand() * this.width, (rand() - 0.85) * this.height];
    }
    this.count = this.active = count;
  }

  /** A spot in low dunes along the floor, where most of the sand lies when the page opens. */
  private dune(grains: number): [number, number] {
    const { width, height } = this;
    const px = rand() * width;
    const wave = 1 + 0.45 * Math.sin((px / width) * 7 + 3.6) + 0.2 * Math.sin((px / width) * 17);
    // Thinning the low parts keeps the sand equally dense everywhere.
    if (rand() * 1.65 > wave) return this.dune(grains);
    // On phones the floor starts out behind the address bar, so spread the sand up to where it shows.
    const extra = clamp(height - window.innerHeight, 0, 90);
    return [px, height - 3 - rand() * (extra + wave * (grains / width) * (CELL ** 2 / GRAINS) * 1.1)];
  }

  /** An even, staggered grid that the dots return to in drift mode. */
  private layHomes() {
    const gap = Math.sqrt((this.width * this.height) / this.count);
    const perRow = Math.ceil(this.width / gap) + 2;
    const rowCount = Math.ceil(this.count / perRow);
    for (let i = 0; i < this.count; i++) {
      const row = Math.floor(i / perRow);
      this.homeX[i] = ((i % perRow) + (row % 2) * 0.5 - 0.75) * gap;
      this.homeY[i] = ((row + 0.5) * this.height) / rowCount;
    }
  }

  private listen() {
    const { signal } = this.stop;
    const passive = { signal, passive: true };
    const p = this.pointer;
    const onDots = (e: Event) => !(e.target as Element).closest?.(INTERACTIVE);

    window.addEventListener('resize', () => this.resize(), { signal });
    window.addEventListener('scroll', () => (this.moving ? this.wake() : this.reveal()), passive);
    document.addEventListener('visibilitychange', () => this.wake(), { signal });

    window.addEventListener('pointermove', (e) => {
      if (p.x > FAR) {
        p.vx = clamp(p.vx + (e.clientX - p.x) * 0.5, -46, 46);
        p.vy = clamp(p.vy + (e.clientY - p.y) * 0.5, -46, 46);
      }
      p.x = e.clientX;
      p.y = e.clientY;
      this.wake();
    }, passive);

    window.addEventListener('pointerdown', (e) => {
      p.x = e.clientX;
      p.y = e.clientY;
      if (onDots(e)) p.held = 1;
      this.wake();
    }, passive);

    // Dragging the background would otherwise select text.
    window.addEventListener('mousedown', (e) => onDots(e) && e.preventDefault(), { signal });

    const release = (e: PointerEvent) => {
      if (p.held && e.type === 'pointerup' && this.moving) {
        this.burst(e.clientX, e.clientY, p.held > 9 ? clamp(14 + p.held * 0.16, 14, 34) : 15);
        this.options.onPoke?.();
      }
      p.held = 0;
      if (e.pointerType !== 'mouse') p.x = p.y = FAR;
    };
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    document.documentElement.addEventListener('pointerleave', () => {
      p.x = p.y = FAR;
      p.held = 0;
    }, { signal });
  }

  // ------------------------------------------------------- text as obstacles

  /** Finds the text again. Call it when the control bar changes size. */
  measure() {
    const scroll = window.scrollY;
    this.lines = [];
    document.querySelectorAll('[data-solid]').forEach((element, block) => {
      const boxes = linesOfText(element);
      if (!boxes.length) return;
      boxes.forEach((b, i) => {
        const above = boxes[i - 1];
        const below = boxes[i + 1];
        this.lines.push({
          left: b.left - 13,
          right: b.right + 13,
          top: (above ? (above.bottom + b.top) / 2 : b.top - 7) + scroll,
          bottom: (below ? (b.bottom + below.top) / 2 : b.bottom + 7) + scroll,
          block,
          blockTop: boxes[0].top - 7 + scroll,
          blockBottom: boxes[boxes.length - 1].bottom + 7 + scroll,
          fixed: false,
          floor: false,
        });
      });
    });
    const dock = this.options.dock.getBoundingClientRect();
    this.lines.push({
      left: dock.left - 4,
      right: dock.right + 4,
      top: dock.top - 4,
      bottom: this.height + 40,
      block: -1,
      blockTop: dock.top - 4,
      blockBottom: this.height + 40,
      fixed: true,
      floor: true,
    });
    this.rest.fill(0);
    if (this.moving) this.wake();
    else if (this.count) this.reveal();
  }

  /** Marks which grid cells hold text at the current scroll position. */
  private stamp() {
    this.mask.fill(-1);
    this.visible = [];
    const scroll = window.scrollY;
    for (const line of this.lines) {
      if (this.mode === 'write' && !line.fixed) continue;
      const shift = line.fixed ? 0 : scroll;
      const top = line.top - shift;
      const bottom = line.bottom - shift;
      if (bottom < -20 || top > this.height + 20) continue;
      const index = this.visible.push({
        ...line,
        top,
        bottom,
        blockTop: line.blockTop - shift,
        blockBottom: line.blockBottom - shift,
      }) - 1;
      const x0 = Math.max(0, Math.floor(line.left / CELL));
      const x1 = Math.min(this.cols - 1, Math.floor(line.right / CELL));
      const y0 = Math.max(0, Math.floor(top / CELL));
      const y1 = Math.min(this.rows - 1, Math.floor(bottom / CELL));
      for (let row = y0; row <= y1; row++) this.mask.fill(index, row * this.cols + x0, row * this.cols + x1 + 1);
    }
  }

  /** If the point is inside text, how far it is to get out in each direction. */
  private exits(px: number, py: number): Exits | null {
    if (px < 0 || py < 0) return null;
    const col = Math.floor(px / CELL);
    const row = Math.floor(py / CELL);
    if (col >= this.cols || row >= this.rows) return null;
    const found = this.mask[row * this.cols + col];
    // A cell on the border of two lines only remembers the lower one.
    for (let k = found; k >= 0 && k > found - 2; k--) {
      const line = this.visible[k];
      if (px <= line.left || px >= line.right || py <= line.top || py >= line.bottom) continue;
      const covers = (other?: Line) => other && other.block === line.block && px > other.left && px < other.right;
      const left = px - line.left;
      const right = line.right - px;
      const up = py - (covers(this.visible[k - 1]) ? line.blockTop : line.top);
      const down = line.floor ? 1e4 : (covers(this.visible[k + 1]) ? line.blockBottom : line.bottom) - py;
      return { left, right, up, down, nearest: Math.min(left, right, up, down), line };
    }
    return null;
  }

  // ----------------------------------------------------------------- words

  /** Finds the biggest way to fit the word on screen and gives each dot a spot in it. */
  private spell() {
    const text = this.word.trim() || 'type me';
    const wide = this.width > 640;
    const w = Math.round(this.width * 0.92);
    const h = Math.round(this.height * (wide ? 0.66 : 0.5));
    const sheet = document.createElement('canvas');
    sheet.width = w;
    sheet.height = h;
    const g = sheet.getContext('2d', { willReadFrequently: true })!;
    const font = (size: number) => `700 ${size}px Unbounded, Verdana, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = font(100);

    const words = text.split(/\s+/);
    let best = { size: 0, lines: [text] };
    for (let n = 1; n <= words.length; n++) {
      const lines = balance(words, n);
      const size = Math.min(...lines.map((l) => (w / g.measureText(l).width) * 98), h / lines.length / 1.05);
      if (size > best.size) best = { size, lines };
    }
    g.font = font(best.size);
    best.lines.forEach((line, i) => {
      g.fillText(line, w / 2, h / 2 + (i - (best.lines.length - 1) / 2) * best.size * 1.05);
    });

    const pixels = g.getImageData(0, 0, w, h).data;
    const spots: number[] = [];
    for (let row = 0; row < h; row += 3) {
      for (let col = 0; col < w; col += 3) if (pixels[(row * w + col) * 4 + 3] > 128) spots.push(col, row);
    }
    const total = spots.length / 2;
    if (!total) return;
    for (let i = 0; i < this.count; i++) {
      const k = Math.floor(((i + rand()) / this.count) * total) * 2;
      this.wordX[i] = (this.width - w) / 2 + spots[k] + rand() * 3;
      this.wordY[i] = this.height * 0.05 + spots[k + 1] + rand() * 3;
    }
  }

  // ---------------------------------------------------------------- motion

  private get moving() {
    return !this.options.still && !this.paused;
  }

  private wake() {
    this.calm = 0;
    if (this.frame || !this.moving || document.hidden || this.options.covered?.()) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (!this.moving || document.hidden || this.options.covered?.()) return;
    const f = clamp((now - this.last) / 16.67, 0.4, 2);
    this.last = now;
    this.swell += ((this.mode === 'drift' ? 1 : 0) - this.swell) * 0.05 * f;
    const awake = this.step(f);
    this.draw();

    // Fewer dots if this device can't keep up.
    this.slowness += f;
    if (++this.samples === 45) {
      if (this.slowness / 45 > 1.55 && this.active > 1000) this.active = Math.floor(this.active * 0.8);
      this.slowness = this.samples = 0;
    }
    // Settled sand costs nothing until something disturbs it.
    this.calm += f;
    const settled = (this.calm > 120 && awake < this.active * 0.01) || (this.calm > 900 && awake < this.active * 0.05);
    if (this.mode === 'sand' && settled && !this.bursts.length && !this.pointer.held) return;
    this.frame = requestAnimationFrame(this.tick);
  };

  /** Moves every dot by `f` sixtieths of a second. Returns how many are still moving. */
  private step(f: number) {
    this.time += f / 60;
    this.stamp();
    const { x, y, vx, vy, seed, rest, hidden, crowd, cols, rows, width, height, mode, pointer, hole, time } = this;
    const sand = mode === 'sand';
    const wide = width > 640;

    const scrolled = window.scrollY - this.scrollY;
    this.scrollY = window.scrollY;
    // Scrolling only disturbs the sand while there's text for it to lie on.
    if (scrolled && this.visible.some((line) => !line.fixed)) rest.fill(0);

    if (pointer.held) pointer.held += f;
    const pulling = pointer.held > 9;
    if (mode === 'hole') {
      const away = pointer.x <= FAR;
      const toX = away ? width * (wide ? 0.72 + 0.16 * Math.sin(time * 0.5) : 0.5 + 0.3 * Math.sin(time * 0.5)) : pointer.x;
      const toY = away ? height * (0.45 + 0.25 * Math.sin(time * 0.73)) : pointer.y;
      hole.x += (toX - hole.x) * 0.09 * f;
      hole.y += (toY - hole.y) * 0.09 * f;
    }
    for (const b of this.bursts) b.radius += 15 * f;
    this.bursts = this.bursts.filter((b) => b.radius < b.reach);

    crowd.fill(0);
    for (let i = 0; i < this.active; i++) {
      const col = Math.floor(x[i] / CELL);
      const row = Math.floor(y[i] / CELL);
      if (col >= 0 && row >= 0 && col < cols && row < rows) crowd[row * cols + col]++;
    }

    const drag = { sand: 0.97, drift: 0.9, hole: 1, storm: 1, write: 0.8 }[mode] ** f;
    const room = mode === 'write' ? 9 : 2;
    const touch = wide ? 120 : 80;
    const stirring = Math.abs(pointer.vx) + Math.abs(pointer.vy) > 0.5;
    let awake = 0;

    for (let i = 0; i < this.active; i++) {
      let px = x[i];
      let py = y[i];
      let ux = vx[i];
      let uy = vy[i];
      const q = seed[i];
      const dx = px - pointer.x;
      const dy = py - pointer.y;
      const near = dx * dx + dy * dy;

      if (sand && rest[i] >= ASLEEP) {
        const disturbed = pulling || (stirring && near < touch * touch) || this.bursts.length;
        if (!disturbed && this.slope(px, py, q) === null) continue;
        rest[i] = 0;
      }

      if (sand) {
        uy += (0.34 + q * 0.1) * f;
      } else if (mode === 'drift') {
        let toX = this.homeX[i] + Math.sin(this.homeY[i] * 0.011 + time * 0.7) * 16;
        let toY = this.homeY[i] + Math.cos(this.homeX[i] * 0.009 - time * 0.55) * 16;
        const e = this.exits(toX, toY);
        if (e) {
          // Its spot is behind text, so wait beside it instead.
          if (e.nearest === e.right) toX += e.right * 1.3;
          else if (e.nearest === e.left) toX -= e.left * 1.3;
          else if (e.nearest === e.up) toY -= e.up * 1.3;
          else toY += e.down * 1.3;
          if (this.exits(toX, toY)) {
            toX = px;
            toY = py;
          }
        }
        ux += (toX - px) * 0.011 * f;
        uy += (toY - py) * 0.011 * f - scrolled * 0.1 * (0.4 + q);
      } else if (mode === 'hole') {
        const hx = hole.x - px;
        const hy = hole.y - py;
        const d = Math.hypot(hx, hy) + 1;
        const spin = 5.2 * Math.sqrt(230 / (d + 45)) * (0.7 + q * 0.6);
        const fall = 0.9 + 75 / (d + 25);
        ux += ((hx / d) * fall - (hy / d) * spin - ux) * 0.07 * f;
        uy += ((hy / d) * fall + (hx / d) * spin - uy) * 0.07 * f;
        if (d < 15) {
          [px, py] = this.edge();
          ux = uy = 0;
        }
      } else if (mode === 'storm') {
        const a = px * 0.0052 + time * 0.5;
        const b = py * 0.0078 - time * 0.35;
        const c = (px + py) * 0.0034 - time * 0.42;
        const speed = 0.6 + q * 0.8;
        ux += ((-2.8 - Math.sin(a) * Math.sin(b) * 7.8 + Math.cos(c) * 3) * speed - ux) * 0.07 * f;
        uy += ((-Math.cos(a) * Math.cos(b) * 5.2 - Math.cos(c) * 3) * speed - uy) * 0.07 * f;
        if (px < -20) {
          px = width + 18;
          py = rand() * height;
        } else if (px > width + 20) px = -18;
        if (py < -20) py = height + 18;
        else if (py > height + 20) py = -18;
      } else {
        ux += (this.wordX[i] - px) * 0.045 * f;
        uy += (this.wordY[i] - py) * 0.045 * f;
      }

      if (pulling && mode !== 'hole') {
        const d = Math.sqrt(near) + 1;
        if (d < 460) {
          const g = (1 - d / 460) * 2.1 * f;
          ux += (-dx / d - (dy / d) * 0.55) * g;
          uy += (-dy / d + (dx / d) * 0.55) * g;
        }
      } else if (near < touch * touch && (stirring || !sand)) {
        const d = Math.sqrt(near) + 1;
        const w = 1 - d / touch;
        ux += (pointer.vx * 0.2 + (dx / d) * 0.5) * w * f;
        uy += (pointer.vy * 0.2 + (dy / d) * 0.5) * w * f;
      }
      for (const b of this.bursts) {
        const ex = px - b.x;
        const ey = py - b.y;
        const d = Math.hypot(ex, ey) + 1;
        if (Math.abs(d - b.radius) < 20) {
          const g = b.power * (1 - b.radius / b.reach) * (0.55 + q * 0.9);
          ux += (ex / d) * g;
          uy += (ey / d) * g;
        }
      }

      ux *= drag;
      uy *= drag;
      const speed = Math.hypot(ux, uy);
      if (speed > 38) {
        ux *= 38 / speed;
        uy *= 38 / speed;
      }

      if (sand) {
        vx[i] = ux;
        vy[i] = uy;
        if (this.pour(i, f)) awake++;
        continue;
      }
      px += ux * f;
      py += uy * f;

      // Crowding: move from full cells towards emptier ones.
      const col = Math.floor(px / CELL);
      const row = Math.floor(py / CELL);
      if (col > 0 && row > 0 && col < cols - 1 && row < rows - 1) {
        const cell = row * cols + col;
        const over = Math.min(4, crowd[cell] - room);
        if (over > 0) {
          const sideways = clamp((crowd[cell - 1] - crowd[cell + 1] + q - 0.5) * 0.22, -2.6, 2.6);
          const upward = crowd[cell - cols] - crowd[cell + cols];
          px += sideways * f + (rand() - 0.5) * over * 0.5;
          py += clamp(upward * 0.22, -2.6, 2.6) * f;
        }
      }

      // Text pushes back. A dot deep inside it stays hidden until it's out.
      const e = this.exits(px, py);
      hidden[i] = 0;
      if (e) {
        const go = e.nearest < 34 ? e.nearest + rand() * 1.5 : 34 * f;
        hidden[i] = e.nearest < 34 ? 0 : 1;
        const sideways = e.nearest === e.left || e.nearest === e.right;
        if (e.nearest === e.up) {
          py -= go;
          uy = -Math.abs(uy) * 0.3;
        } else if (e.nearest === e.down) {
          py += go;
          uy = Math.abs(uy) * 0.3;
        } else if (e.nearest === e.left) {
          px -= go;
          ux = -Math.abs(ux) * 0.3;
        } else {
          px += go;
          ux = Math.abs(ux) * 0.3;
        }
        if (mode === 'drift') {
          ux *= 0.4;
          uy *= 0.4;
        } else if (mode === 'storm' || mode === 'hole') {
          // Slide along the text, and now and then start over from the edge.
          if (sideways) uy += (py < (e.line.blockTop + e.line.blockBottom) / 2 ? -1.6 : 1.6) * f;
          if (rand() < (mode === 'storm' ? 0.03 : 0.008) * f) [px, py] = this.edge();
        }
      }

      awake++;
      x[i] = px;
      y[i] = py;
      vx[i] = ux;
      vy[i] = uy;
    }

    pointer.vx *= 0.8 ** f;
    pointer.vy *= 0.8 ** f;
    return awake;
  }

  /** The cell a point is in, or -1 off screen. */
  private cellAt(px: number, py: number) {
    const col = Math.floor(px / CELL);
    const row = Math.floor(py / CELL);
    return col < 0 || row < 0 || col >= this.cols || row >= this.rows ? -1 : row * this.cols + col;
  }

  /** Whether a grain can't move into this spot: it's text, the floor, or a full cell. */
  private blocked(px: number, py: number) {
    if (py > this.height - 2 || px < 1 || px > this.width - 1) return true;
    const cell = this.cellAt(px, py);
    return (cell >= 0 && this.crowd[cell] >= GRAINS) || this.exits(px, py) !== null;
  }

  /** Where a resting grain would go next: 0 for straight down, -1 or 1 to roll off, null to stay. */
  private slope(px: number, py: number, q: number): -1 | 0 | 1 | null {
    if (!this.blocked(px, py + CELL)) return 0;
    const first = q < 0.5 ? -1 : 1;
    for (const side of [first, -first] as (-1 | 1)[]) {
      if (!this.blocked(px + side * CELL, py) && !this.blocked(px + side * CELL, py + CELL)) return side;
    }
    return null;
  }

  /** Moves one grain of sand. Returns false once it has come to rest. */
  private pour(i: number, f: number) {
    const { crowd, height, width } = this;
    let px = this.x[i];
    let py = this.y[i];
    let ux = this.vx[i];
    let uy = this.vy[i];
    const from = this.cellAt(px, py);
    if (from >= 0) crowd[from]--;
    this.hidden[i] = 0;

    const e = this.exits(px, py);
    if (e) {
      // Text has scrolled into it.
      const go = Math.min(e.nearest + 1, 34 * f);
      this.hidden[i] = e.nearest > 34 ? 1 : 0;
      if (e.nearest === e.up) py -= go;
      else if (e.nearest === e.down) py += go;
      else px += e.nearest === e.left ? -go : go;
      ux *= 0.5;
      uy = Math.min(uy, 0);
    } else if (from >= 0 && crowd[from] >= GRAINS) {
      // Too many grains here, so this one is squeezed out.
      const side = this.seed[i] < 0.5 ? -1 : 1;
      if (!this.blocked(px + side * CELL, py)) px += side * CELL * 0.6;
      else if (!this.blocked(px - side * CELL, py)) px -= side * CELL * 0.6;
      else py -= CELL * 0.6;
      ux *= 0.5;
      uy = 0;
    } else {
      const toX = px + ux * f;
      const toY = py + uy * f;
      const hops = Math.max(1, Math.ceil(Math.max(Math.abs(toX - px), Math.abs(toY - py)) / CELL));
      const stepX = (toX - px) / hops;
      const stepY = (toY - py) / hops;
      const thrown = uy < 0 || Math.abs(ux) > 6;
      for (let hop = 0; hop < hops; hop++) {
        const inText = this.exits(px + stepX, py + stepY) !== null;
        const stays = this.cellAt(px + stepX, py + stepY) === this.cellAt(px, py);
        if (!inText && py + stepY < height - 2 && (stays || thrown || !this.blocked(px + stepX, py + stepY))) {
          px += stepX;
          py += stepY;
          continue;
        }
        const roll = this.slope(px, py, this.seed[i]);
        if (roll) {
          px += roll * CELL * 0.6;
          ux = roll * 0.8;
          uy = Math.min(uy, 2);
        } else {
          ux *= thrown ? -0.3 : 0.2;
          uy = thrown ? uy * -0.2 : 0;
        }
        break;
      }
    }
    if (px < 2 || px > width - 2) ux *= -0.4;
    px = clamp(px, 2, width - 2);
    py = Math.min(py, height - 2);

    const to = this.cellAt(px, py);
    if (to >= 0) crowd[to]++;
    const moved = Math.abs(px - this.x[i]) + Math.abs(py - this.y[i]);
    this.rest[i] = moved < 1 ? this.rest[i] + 1 : 0;
    const asleep = this.rest[i] >= ASLEEP;
    this.x[i] = px;
    this.y[i] = py;
    this.vx[i] = asleep ? 0 : ux;
    this.vy[i] = asleep ? 0 : uy;
    return !asleep;
  }

  /** A random spot just outside the screen. */
  private edge(): [number, number] {
    const side = rand();
    if (side < 0.5) return [this.width + 14, rand() * this.height];
    return [rand() * this.width, side < 0.75 ? -14 : this.height + 14];
  }

  /** For people who prefer no motion: work out where the sand lands, then show only that. */
  private settle() {
    for (let i = 0; i < 260; i++) this.step(1);
    this.reveal();
  }

  /** Redraws without moving anything, hiding dots that are now behind text. */
  private reveal() {
    this.stamp();
    for (let i = 0; i < this.count; i++) this.hidden[i] = this.exits(this.x[i], this.y[i]) ? 1 : 0;
    this.draw();
  }

  // --------------------------------------------------------------- drawing

  private sizeOf(i: number) {
    const { x, y, time, swell } = this;
    const grain = 2.2 + this.seed[i] * 2.4;
    if (swell < 0.01) return grain;
    const wave =
      Math.sin(x[i] * 0.0075 + time * 0.8) +
      Math.sin(y[i] * 0.0105 - time * 0.6) +
      Math.sin((x[i] * 0.6 - y[i]) * 0.0068 + time * 0.45) +
      Math.sin(Math.hypot(x[i] - this.width * 0.7, y[i] - this.height * 0.4) * 0.012 - time * 1.1);
    const h = clamp(wave * 0.2 + 0.45, 0, 1);
    return (1.3 + h * h * 6.4) * swell + grain * (1 - swell);
  }

  private draw() {
    const { ctx, x, y, vx, vy, palette } = this;
    const scale = this.width > 640 ? 1 : 0.82;
    // Falling sand is quick, so it only heats up when thrown.
    const sand = this.mode === 'sand';
    const [warm, hot] = sand ? [17, 27] : this.mode === 'drift' ? [16, 26] : [7, 19];
    const streaks: number[][] = [[], []];
    // Dots are dim at rest, and brighten when they move or the pointer is near.
    const shades: number[][] = [[], [], []];
    const glow = this.width > 640 ? 190 : 120;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = palette.ink;
    for (let i = 0; i < this.active; i++) {
      if (this.hidden[i]) continue;
      const speed = Math.abs(vx[i]) + Math.abs(vy[i]);
      if (speed > warm) {
        streaks[speed > hot ? 1 : 0].push(i);
        continue;
      }
      const d = Math.hypot(x[i] - this.pointer.x, y[i] - this.pointer.y);
      shades[this.mode === 'write' || speed > 5 || d < glow * 0.5 ? 2 : speed > 2 || d < glow ? 1 : 0].push(i);
    }
    shades.forEach((dots, k) => {
      ctx.globalAlpha = [0.5, 0.75, 1][k];
      for (const i of dots) {
        const s = this.sizeOf(i) * scale;
        // Resting grains are drawn at slightly different heights, or a pile would show its grid.
        const lift = sand ? ((this.seed[i] * 97) % 1) * CELL * Math.min(1, this.rest[i] / ASLEEP) : 0;
        ctx.fillRect(x[i] - s / 2, y[i] - lift - s / 2, s, s);
      }
    });
    ctx.globalAlpha = 1;
    streaks.forEach((dots, k) => {
      ctx.strokeStyle = palette.heat[k];
      ctx.lineWidth = k ? 2.4 : 3.2;
      ctx.beginPath();
      for (const i of dots) {
        ctx.moveTo(x[i], y[i]);
        ctx.lineTo(x[i] - vx[i] * 1.5, y[i] - vy[i] * 1.5);
      }
      ctx.stroke();
    });
  }
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** One box per line of text, with the outline smoothed so dots can't get stuck in dents. */
function linesOfText(element: Element): Box[] {
  const range = document.createRange();
  range.selectNodeContents(element);
  const lines: Box[] = [];
  for (const r of Array.from(range.getClientRects())) {
    if (r.width < 2 || r.height < 2) continue;
    const middle = (r.top + r.bottom) / 2;
    const same = lines.find((l) => Math.abs((l.top + l.bottom) / 2 - middle) < Math.min(l.bottom - l.top, r.height) / 2);
    if (same) {
      same.left = Math.min(same.left, r.left);
      same.right = Math.max(same.right, r.right);
      same.top = Math.min(same.top, r.top);
      same.bottom = Math.max(same.bottom, r.bottom);
    } else lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
  }
  lines.sort((a, b) => a.top - b.top);
  return smooth(lines);
}

/** Widens each line to fill dents: going down the block, an edge may move out and then in, but not out again. */
export function smooth(lines: Box[]): Box[] {
  return lines.map((line, i) => {
    const above = lines.slice(0, i + 1);
    const below = lines.slice(i);
    return {
      ...line,
      right: Math.min(Math.max(...above.map((l) => l.right)), Math.max(...below.map((l) => l.right))),
      left: Math.max(Math.min(...above.map((l) => l.left)), Math.min(...below.map((l) => l.left))),
    };
  });
}

/** Splits words over `n` lines of roughly equal length. */
function balance(words: string[], n: number): string[] {
  const target = words.join(' ').length / n;
  const lines: string[][] = Array.from({ length: n }, () => []);
  let line = 0;
  let used = 0;
  for (const word of words) {
    if (line < n - 1 && lines[line].length && used + word.length / 2 > target * (line + 1)) line++;
    lines[line].push(word);
    used += word.length + 1;
  }
  return lines.filter((l) => l.length).map((l) => l.join(' '));
}

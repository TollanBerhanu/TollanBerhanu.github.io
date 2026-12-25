/**
 * A picture made of sand. Every colored cell of a small image is one grain that
 * remembers where it belongs. Knocked grains fall and pile up, then find their
 * way back, or on to the next picture. This file knows nothing about what the
 * pictures show: hand it pixels and it does the rest.
 */

const HELD = 1;
const FLYING = 2;
const PILED = 3;
const ASLEEP = 4;
const HOMING = 5;
/** Off the screen or inside the black hole, waiting to be called back. */
const AWAY = 6;

const rand = Math.random;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export interface GrainOptions {
  still: boolean;
  /** Boxes on the screen that sand can lie on. */
  solids: () => { left: number; right: number; top: number; bottom: number }[];
  /** How much of the bottom of the screen is taken up. */
  floor: () => number;
}

export class Grains {
  cell = 3;
  cols = 0;
  rows = 0;
  private ctx: CanvasRenderingContext2D;
  private image!: ImageData;
  private frameImg!: Uint32Array;

  private x = new Float32Array(0);
  private y = new Float32Array(0);
  private vx = new Float32Array(0);
  private vy = new Float32Array(0);
  private t = new Float32Array(0);
  private state = new Uint8Array(0);
  private home = new Int32Array(0);
  private color = new Uint32Array(0);
  private was = new Uint32Array(0);
  /** One past the highest grain in use. */
  private count = 0;
  private unused: number[] = [];

  /** Which grain is in each cell, plus one. The picture lies behind the loose sand. */
  private held = new Int32Array(0);
  private pile = new Int32Array(0);
  private heldImg = new Uint32Array(0);
  private pileImg = new Uint32Array(0);
  private solid = new Uint8Array(0);

  private active = new Int32Array(0);
  private actives = 0;
  private edge: number[] = [];
  private target: Uint32Array | null = null;
  private frame = 0;
  private last = 0;
  private quiet = 0;
  private broken = false;
  private show: { kind: 'storm' | 'hole'; t: number; x: number; y: number } | null = null;
  private stopped = false;

  constructor(private canvas: HTMLCanvasElement, private options: GrainOptions) {
    this.ctx = canvas.getContext('2d')!;
    this.resize();
  }

  destroy() {
    this.stopped = true;
    cancelAnimationFrame(this.frame);
  }

  resize() {
    const w = window.innerWidth;
    const h = Math.max(this.canvas.parentElement?.clientHeight ?? 0, window.innerHeight);
    this.cell = clamp(Math.round(Math.sqrt((w * h) / (w > 760 ? 150000 : 90000))), 2, 6);
    this.cols = Math.ceil(w / this.cell);
    this.rows = Math.ceil(h / this.cell);
    const cells = this.cols * this.rows;
    this.canvas.width = this.cols;
    this.canvas.height = this.rows;
    this.canvas.style.width = `${this.cols * this.cell}px`;
    this.canvas.style.height = `${this.rows * this.cell}px`;
    this.image = this.ctx.createImageData(this.cols, this.rows);
    this.frameImg = new Uint32Array(this.image.data.buffer);
    this.x = new Float32Array(cells);
    this.y = new Float32Array(cells);
    this.vx = new Float32Array(cells);
    this.vy = new Float32Array(cells);
    this.t = new Float32Array(cells);
    this.state = new Uint8Array(cells);
    this.home = new Int32Array(cells);
    this.color = new Uint32Array(cells);
    this.was = new Uint32Array(cells);
    this.held = new Int32Array(cells);
    this.pile = new Int32Array(cells);
    this.heldImg = new Uint32Array(cells);
    this.pileImg = new Uint32Array(cells);
    this.solid = new Uint8Array(cells);
    this.active = new Int32Array(cells);
    this.count = this.actives = 0;
    this.unused = [];
    this.edge = [];
    this.target = null;
    this.show = null;
    this.measure();
  }

  /** Finds the text again after it has moved. Sand that lay on it falls. */
  measure() {
    const { cols, rows, cell, solid } = this;
    solid.fill(0);
    this.options.solids().forEach((b) => {
      const [x0, x1] = [clamp(Math.round(b.left / cell), 0, cols), clamp(Math.round(b.right / cell), 0, cols)];
      for (let row = clamp(Math.round(b.top / cell), 0, rows); row < clamp(Math.round(b.bottom / cell), 0, rows); row++) solid.fill(1, row * cols + x0, row * cols + x1);
    });
    const floor = clamp(this.rows - Math.round(this.options.floor() / cell), 1, rows);
    solid.fill(1, floor * cols);
    for (let i = 0; i < this.count; i++) if (this.state[i] === ASLEEP) this.activate(i, PILED);
    if (this.actives) this.wake();
  }

  // -------------------------------------------------------------- pictures

  /** Sends every grain to its place in a new picture. A pixel of 0 is empty. */
  paint(pixels: Uint32Array) {
    const first = !this.target;
    this.target = pixels;
    this.broken = false;
    this.show = null;
    this.edge = [];
    const spots = this.sorted(pixels.length, (c) => pixels[c] !== 0, (c) => c % this.cols);
    if (this.options.still) {
      this.held.fill(0);
      this.heldImg.set(pixels);
      this.draw();
      return;
    }
    if (first) {
      // The first picture pours in from above.
      spots.forEach((c) => {
        const i = this.count++;
        this.x[i] = this.vx[i] = (c % this.cols) + (rand() - 0.5) * 12;
        this.y[i] = this.vy[i] = -2 - rand() * this.rows * 0.5;
        this.color[i] = this.was[i] = pixels[c];
        this.home[i] = c;
        this.t[i] = -rand() * 0.5 - (1 - c / pixels.length) * 0.7;
        this.activate(i, HOMING);
      });
      this.wake();
      return;
    }
    const grains = this.sorted(this.count, (i) => this.state[i] !== 0, (i) => clamp(this.x[i], 0, this.cols - 1));
    const total = Math.max(grains.length, spots.length);
    const seen = new Uint8Array(this.count);
    this.held.fill(0);
    this.pile.fill(0);
    this.heldImg.fill(0);
    this.pileImg.fill(0);
    this.actives = 0;
    let before = -1;
    for (let k = 0; k < total; k++) {
      const from = grains[Math.floor((k * grains.length) / total)];
      const spot = Math.floor((k * spots.length) / total);
      let i = from;
      if (seen[from]) {
        // More spots than grains, so this one splits.
        i = this.unused.pop() ?? this.count++;
        if (i >= this.x.length) break;
        this.x[i] = this.x[from];
        this.y[i] = this.y[from];
        this.color[i] = this.was[from];
      } else seen[from] = 1;
      this.was[i] = this.color[i];
      this.color[i] = pixels[spots[spot]];
      this.vx[i] = this.x[i];
      this.vy[i] = this.y[i];
      // Fewer spots than grains, so some arrive where another already is and vanish.
      this.home[i] = spot === before ? -1 - spots[spot] : spots[spot];
      before = spot;
      this.t[i] = -rand() * 0.42 - (this.x[i] / this.cols) * 0.3;
      this.activate(i, HOMING);
    }
    this.wake();
  }

  /** Numbers from 0 to n that pass, ordered by column with some noise, so that neighbors travel together. */
  private sorted(n: number, pass: (i: number) => boolean, column: (i: number) => number) {
    const spread = this.cols + 40;
    const keys = new Uint16Array(n);
    const starts = new Uint32Array(spread + 1);
    let total = 0;
    for (let i = 0; i < n; i++) {
      if (!pass(i)) {
        keys[i] = 65535;
        continue;
      }
      keys[i] = column(i) + rand() * 38;
      starts[keys[i] + 1]++;
      total++;
    }
    for (let k = 0; k < spread; k++) starts[k + 1] += starts[k];
    const out = new Int32Array(total);
    for (let i = 0; i < n; i++) if (keys[i] !== 65535) out[starts[keys[i]]++] = i;
    return out;
  }

  // -------------------------------------------------------------- trouble

  /** Knocks grains loose around a point, in pixels. `deep` also brings down whatever stood on them. */
  dig(px: number, py: number, radius: number, pushX: number, pushY: number, deep: boolean) {
    if (this.options.still || this.show) return;
    const { cols, rows, cell } = this;
    const cx = px / cell;
    const cy = py / cell;
    const r = radius / cell;
    for (let row = Math.max(0, Math.floor(cy - r)); row <= Math.min(rows - 1, cy + r); row++) {
      for (let col = Math.max(0, Math.floor(cx - r)); col <= Math.min(cols - 1, cx + r); col++) {
        const d = Math.hypot(col - cx, row - cy) / r;
        if (d > 0.72 + rand() * 0.28) continue;
        const c = row * cols + col;
        const blast = deep ? (1.1 - d) * (0.6 + rand()) : 0.35;
        const vx = ((col - cx) / r) * blast * 2.1 + pushX * (0.4 + rand() * 0.7);
        const vy = ((row - cy) / r) * blast * 1.7 + pushY * (0.4 + rand() * 0.7) - blast * 0.7;
        if (this.held[c]) this.release(c, vx, vy, deep);
        const loose = this.pile[c];
        if (loose) {
          this.lift(c);
          this.fly(loose - 1, vx, vy);
        }
      }
    }
    this.broken = true;
    this.quiet = 0;
    this.wake();
  }

  storm() {
    if (this.options.still || !this.target) return;
    this.show = { kind: 'storm', t: 0, x: 0, y: 0 };
    this.broken = true;
    this.wakePile();
    this.wake();
  }

  /** Opens a black hole. It follows the pointer until it collapses. */
  hole(px: number, py: number) {
    if (this.options.still || !this.target) return;
    this.show = { kind: 'hole', t: 0, x: px / this.cell, y: py / this.cell };
    this.broken = true;
    this.wakePile();
    this.wake();
  }
  moveHole(px: number, py: number) {
    if (this.show?.kind !== 'hole') return;
    this.show.x = px / this.cell;
    this.show.y = py / this.cell;
  }

  private wakePile() {
    for (let i = 0; i < this.count; i++) {
      if (this.state[i] !== PILED && this.state[i] !== ASLEEP) continue;
      const c = this.cellOf(i);
      if (this.pile[c] === i + 1) this.lift(c);
      const listed = this.state[i] === PILED;
      this.state[i] = FLYING;
      if (!listed) this.active[this.actives++] = i;
      this.vx[i] = this.vy[i] = 0;
    }
  }

  /** Takes a grain out of the picture. */
  private release(c: number, vx: number, vy: number, deep: boolean) {
    const i = this.held[c] - 1;
    this.held[c] = 0;
    this.heldImg[c] = 0;
    this.x[i] = (c % this.cols) + 0.5;
    this.y[i] = Math.floor(c / this.cols) + 0.5;
    this.fly(i, vx, vy);
    if (deep && c >= this.cols && this.held[c - this.cols] && rand() > 0.017) this.edge.push(c - this.cols);
  }

  private fly(i: number, vx: number, vy: number) {
    this.vx[i] = vx;
    this.vy[i] = vy;
    if (this.state[i] === PILED) this.state[i] = FLYING;
    else this.activate(i, FLYING);
  }

  /** Takes a grain off the pile and lets the ones above it slide. */
  private lift(c: number) {
    this.pile[c] = 0;
    this.pileImg[c] = 0;
    for (const above of [c - this.cols, c - this.cols - 1, c - this.cols + 1]) {
      const i = above >= 0 ? this.pile[above] - 1 : -1;
      if (i >= 0 && this.state[i] === ASLEEP) this.activate(i, PILED);
    }
  }

  private activate(i: number, state: number) {
    this.state[i] = state;
    if (state === PILED) this.t[i] = 0;
    this.active[this.actives++] = i;
  }

  private cellOf(i: number) {
    return clamp(Math.floor(this.y[i]), 0, this.rows - 1) * this.cols + clamp(Math.floor(this.x[i]), 0, this.cols - 1);
  }

  // ---------------------------------------------------------------- motion

  wake() {
    if (this.frame || this.stopped || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (this.stopped || document.hidden) return;
    const dt = clamp((now - this.last) / 1000, 0.006, 0.034);
    this.last = now;
    this.crumble();
    if (this.show) this.perform(dt);
    this.step(dt);
    this.draw();
    this.quiet += dt;
    // Left alone, the picture puts itself back together.
    if (this.broken && !this.show && this.quiet > 3.2 && this.target) this.paint(this.target);
    if (this.actives || this.edge.length || this.show || this.broken) this.frame = requestAnimationFrame(this.tick);
  };

  /** Whatever stood on a hole follows it down. */
  private crumble() {
    for (let round = 0; round < 3; round++) {
      const waiting = this.edge;
      this.edge = [];
      for (const c of waiting) {
        if (!this.held[c]) continue;
        if (rand() < 0.45) this.release(c, (rand() - 0.5) * 0.25, 0, true);
        else this.edge.push(c);
      }
    }
  }

  private perform(dt: number) {
    const show = this.show!;
    const { cols, rows, held } = this;
    show.t += dt;
    if (show.kind === 'storm') {
      // The wind peels the picture away from the left.
      const front = (show.t / 1.9) * (cols + 60);
      for (let row = 0; row < rows; row++) {
        for (let col = Math.max(0, Math.floor(front - 70)); col < Math.min(cols, front - (row % 7) * 3); col++) {
          const c = row * cols + col;
          if (held[c] && (rand() < 0.07 || col < front - 60)) this.release(c, 2 + rand() * 3, -rand() * 1.4, false);
        }
      }
      if (show.t > 3.1) this.recall((i) => {
        this.x[i] = -2 - rand() * cols * 0.4;
      });
    } else {
      const reach = Math.min(1.2, show.t / 2.6) * Math.hypot(cols, rows) * 0.62;
      for (let c = 0; c < held.length; c++) {
        if (!held[c]) continue;
        const d = Math.hypot((c % cols) - show.x, c / cols - show.y);
        if (d < reach && rand() < 0.09) this.release(c, 0, 0, false);
      }
      if (show.t > 5) {
        // It has had enough, and throws it all up again.
        const { x, y } = show;
        this.show = null;
        this.quiet = 1.2;
        for (let i = 0; i < this.count; i++) {
          if (this.state[i] !== AWAY && this.state[i] !== FLYING) continue;
          const angle = rand() * Math.PI * 2;
          const force = 1 + rand() ** 0.5 * 5.5;
          if (this.state[i] === AWAY) {
            this.x[i] = x;
            this.y[i] = y;
            this.activate(i, FLYING);
          }
          this.vx[i] = Math.cos(angle) * force;
          this.vy[i] = Math.sin(angle) * force * 0.8 - 1;
        }
      }
    }
  }

  private recall(place: (i: number) => void) {
    for (let i = 0; i < this.count; i++) if (this.state[i] === AWAY) place(i);
    this.show = null;
    if (this.target) this.paint(this.target);
  }

  private step(dt: number) {
    const { x, y, vx, vy, t, state, active, home, cols, show } = this;
    const f = dt * 60;
    const time = this.last / 1000;
    let kept = 0;
    // Grains woken during the loop are added at the end, and dealt with next time.
    const n = this.actives;
    for (let k = 0; k < n; k++) {
      const i = active[k];
      const s = state[i];
      let stays = true;
      if (s === HOMING) {
        t[i] += dt / 1.15;
        const q = t[i];
        if (q >= 1) {
          stays = false;
          const c = home[i];
          if (c < 0) {
            state[i] = 0;
            this.unused.push(i);
          } else {
            state[i] = HELD;
            this.held[c] = i + 1;
            this.heldImg[c] = this.color[i];
            x[i] = (c % cols) + 0.5;
            y[i] = Math.floor(c / cols) + 0.5;
          }
        } else if (q > 0) {
          const c = home[i] < 0 ? -1 - home[i] : home[i];
          const e = q * q * (3 - 2 * q);
          const drift = Math.sin(q * Math.PI);
          x[i] = vx[i] + ((c % cols) + 0.5 - vx[i]) * e + drift * Math.sin(i * 1.7 + q * 5) * 7;
          y[i] = vy[i] + (Math.floor(c / cols) + 0.5 - vy[i]) * e - drift * (6 + (i % 13));
        }
      } else if (s === FLYING) {
        if (show?.kind === 'storm') {
          vx[i] += (4.4 + Math.sin(y[i] * 0.06 + time * 3) * 1.6 - vx[i]) * 0.05 * f;
          vy[i] += (Math.sin(x[i] * 0.035 + time * 2.2 + (i % 5)) * 1.5 - vy[i]) * 0.08 * f;
          x[i] += vx[i] * f;
          y[i] += vy[i] * f;
          if (x[i] > cols + 4) {
            state[i] = AWAY;
            stays = false;
          }
        } else if (show) {
          const dx = show.x - x[i];
          const dy = show.y - y[i];
          const d = Math.hypot(dx, dy) + 0.5;
          const spin = 2.6 * Math.sqrt(60 / (d + 14)) * (0.75 + (i % 10) * 0.05);
          const pull = 0.5 + 34 / (d + 9);
          vx[i] += ((dx / d) * pull - (dy / d) * spin - vx[i]) * 0.09 * f;
          vy[i] += ((dy / d) * pull + (dx / d) * spin - vy[i]) * 0.09 * f;
          x[i] += vx[i] * f;
          y[i] += vy[i] * f;
          if (d < 4) {
            state[i] = AWAY;
            stays = false;
          }
        } else this.fall(i, f);
      } else if (s === PILED) stays = this.slide(i);
      else stays = false;
      if (stays) active[kept++] = i;
    }
    // Close the gap between the grains that stayed and the ones just added.
    for (let k = n; k < this.actives; k++) active[kept++] = active[k];
    this.actives = kept;

  }

  private fall(i: number, f: number) {
    const { x, y, vx, vy, cols, rows, pile, solid } = this;
    const before = this.cellOf(i);
    const inside = solid[before];
    vy[i] = Math.min(6, vy[i] + 0.115 * f);
    vx[i] *= 0.988 ** f;
    let nx = x[i] + vx[i] * f;
    const ny = y[i] + vy[i] * f;
    if (nx < 1 || nx > cols - 1) {
      vx[i] *= -0.4;
      nx = clamp(nx, 1, cols - 1.01);
    }
    // Walk down cell by cell, so that fast grains don't pass through things.
    const col = Math.floor(nx);
    let row = Math.floor(y[i]);
    const to = Math.floor(ny);
    if (to > row && row >= -1) {
      while (row < to) {
        const next = (row + 1) * cols + col;
        if (row + 1 >= rows || pile[next] || (solid[next] && !inside)) {
          this.land(i, col, row);
          return;
        }
        row++;
      }
    } else if (!inside && ny >= 0 && ny < rows && solid[Math.floor(ny) * cols + col]) {
      vx[i] *= -0.4;
      vy[i] *= -0.3;
      return;
    }
    x[i] = nx;
    y[i] = Math.min(ny, rows - 0.5);
  }

  private land(i: number, col: number, row: number) {
    const { cols, pile, solid } = this;
    let r = Math.max(0, row);
    while (r > 0 && (pile[r * cols + col] || solid[r * cols + col])) r--;
    const c = r * cols + col;
    if (pile[c]) return;
    this.x[i] = col + 0.5;
    this.y[i] = r + 0.5;
    this.state[i] = PILED;
    this.t[i] = 0;
    pile[c] = i + 1;
    this.pileImg[c] = this.color[i];
  }

  /** Moves a grain down the slope it lies on. Returns false once it has come to rest. */
  private slide(i: number) {
    const { x, y, t, cols, rows, pile, solid } = this;
    let c = this.cellOf(i);
    const start = c;
    const open = (n: number) => n < cols * rows && !pile[n] && !solid[n];
    for (let n = 0; n < 3; n++) {
      const col = c % cols;
      if (c + cols >= cols * rows) break;
      if (open(c + cols)) c += cols;
      else {
        const side = rand() < 0.5 ? -1 : 1;
        if (col + side >= 0 && col + side < cols && open(c + side) && open(c + cols + side)) c += cols + side;
        else if (col - side >= 0 && col - side < cols && open(c - side) && open(c + cols - side)) c += cols - side;
        else break;
      }
    }
    if (c === start) {
      if (++t[i] < 8) return true;
      this.state[i] = ASLEEP;
      return false;
    }
    t[i] = 0;
    this.lift(start);
    pile[c] = i + 1;
    this.pileImg[c] = this.color[i];
    x[i] = (c % cols) + 0.5;
    y[i] = Math.floor(c / cols) + 0.5;
    return true;
  }

  // --------------------------------------------------------------- drawing

  private draw() {
    const { frameImg: out, heldImg, pileImg, active, state, x, y, t, color, was, cols, rows } = this;
    for (let c = 0; c < out.length; c++) out[c] = pileImg[c] || heldImg[c];
    for (let k = 0; k < this.actives; k++) {
      const i = active[k];
      const s = state[i];
      if (s !== FLYING && s !== HOMING) continue;
      const col = x[i] | 0;
      const row = y[i] | 0;
      if (x[i] < 0 || y[i] < 0 || col >= cols || row >= rows) continue;
      out[row * cols + col] = s === HOMING && t[i] < 0.25 + (i % 16) / 32 ? was[i] : color[i];
    }
    if (this.show?.kind === 'hole') {
      const r = Math.min(9, 2 + this.show.t * 3);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const col = Math.round(this.show.x + dx);
        const row = Math.round(this.show.y + dy);
        const d = Math.hypot(dx, dy);
        if (d <= r && col >= 0 && row >= 0 && col < cols && row < rows) out[row * cols + col] = d > r - 1.5 ? 0xffb0e8ff : 0xff0a0508;
      }
    }
    this.ctx.putImageData(this.image, 0, 0);
  }
}

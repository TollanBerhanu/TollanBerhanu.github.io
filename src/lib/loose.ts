import Matter from 'matter-js';
import { clamp } from './sky';

const { Bodies, Body, Composite, Constraint, Engine, Sleeping } = Matter;

interface Piece {
  element: HTMLElement;
  body: Matter.Body;
  /** Where it belongs. */
  x: number;
  y: number;
  /** Clouds weigh less than air. */
  floats: boolean;
}
export type Pull = 'down' | 'none' | 'up';

/**
 * Gives every `[data-loose]` element on the page a body. They start where the layout
 * put them (see loose-layout.ts), and this only adds transforms.
 * `data-loose` can be "ball", "cloud" or "bus" for things that behave differently.
 */
export class Loose {
  private engine = Engine.create({ enableSleeping: true });
  private pieces: Piece[] = [];
  private walls: Matter.Body[] = [];
  private stop = new AbortController();
  private frame = 0;
  private last = 0;
  private spare = 0;
  private held = new Map<number, { piece: Piece; rope: Matter.Constraint; far: boolean; x: number; y: number }>();
  /** Counts down until things come off, and up while they fly home. */
  private falling: number | null = null;
  private homing: { t: number; from: { x: number; y: number; angle: number }[] } | null = null;
  private pull: Pull = 'down';
  private window = { x: window.screenX, y: window.screenY };
  private drive = 0;
  /** The last thing dragged, so that letting go of it isn't also a click. */
  private thrown = 0;

  constructor(private root: HTMLElement, private floor: () => number, private onFall: () => void) {
    const { signal } = this.stop;
    root.addEventListener('pointerdown', (e) => this.grab(e), { signal });
    window.addEventListener('pointermove', (e) => this.move(e), { signal });
    window.addEventListener('pointerup', (e) => this.release(e), { signal });
    window.addEventListener('pointercancel', (e) => this.release(e), { signal });
    root.addEventListener('dragstart', (e) => e.preventDefault(), { signal });
    root.addEventListener('click', (e) => {
      if (performance.now() - this.thrown > 60) return;
      e.preventDefault();
      e.stopPropagation();
    }, { signal, capture: true });
    document.addEventListener('visibilitychange', () => this.wake(), { signal });
    this.collect();
  }

  destroy() {
    this.stop.abort();
    cancelAnimationFrame(this.frame);
    this.frame = -1;
    Engine.clear(this.engine);
  }

  /** Reads where everything is and gives it a body. */
  private collect() {
    Composite.clear(this.engine.world, false);
    this.pieces = [];
    this.root.querySelectorAll<HTMLElement>('[data-loose]').forEach((element) => {
      element.style.transform = '';
      const box = element.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const kind = element.dataset.loose;
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const feel = { friction: 0.35, frictionAir: 0.008, restitution: 0.28, density: 0.001 };
      const body = kind === 'ball'
        ? Bodies.circle(x, y, box.width / 2, { ...feel, restitution: 0.86, friction: 0.05 })
        : Bodies.rectangle(x, y, box.width, box.height, { ...feel, chamfer: { radius: Math.min(12, box.height / 4) }, ...(kind === 'bus' ? { friction: 0.02, density: 0.003 } : {}) });
      // Made loose and then pinned, because one that starts out pinned has no weight to go back to.
      Body.setStatic(body, true);
      this.pieces.push({ element, body, x, y, floats: kind === 'cloud' });
    });
    const { innerWidth: w, innerHeight: h } = window;
    const ground = this.floor();
    const wall = (x: number, y: number, width: number, height: number) => Bodies.rectangle(x, y, width, height, { isStatic: true, friction: 0.6 });
    this.walls = [wall(w / 2, ground + 200, w + 1600, 400), wall(w / 2, -h - 300, w + 1600, 600), wall(-200, 0, 400, h * 5), wall(w + 200, 0, 400, h * 5)];
    Composite.add(this.engine.world, [...this.walls, ...this.pieces.map((p) => p.body)]);
    this.setPull(this.pull);
  }

  /** Starts over from the current layout, for when that has changed. */
  reset() {
    const loose = this.falling === null && !this.homing && this.pieces.some((p) => !p.body.isStatic);
    this.held.clear();
    this.homing = null;
    this.falling = null;
    this.collect();
    if (loose) this.letGo(0);
    else this.wake();
  }

  /** Everything trembles for a moment, then comes off from the bottom up. */
  letGo(after = 0.7) {
    this.homing = null;
    this.falling = -after;
    this.wake();
  }

  putBack() {
    this.held.forEach(({ rope }) => Composite.remove(this.engine.world, rope));
    this.held.clear();
    this.falling = null;
    const from = this.pieces.map(({ body }) => {
      // The short way round
      const turn = Math.PI * 2;
      const angle = ((((body.angle + Math.PI) % turn) + turn) % turn) - Math.PI;
      Body.setStatic(body, true);
      return { x: body.position.x, y: body.position.y, angle };
    });
    this.homing = { t: 0, from };
    this.wake();
  }

  setPull(pull: Pull) {
    this.pull = pull;
    this.engine.gravity.y = { down: 1, none: 0, up: -1 }[pull];
    // The ceiling is far above the screen, unless things are meant to land on it.
    const top = this.walls[1];
    if (top) Body.setPosition(top, { x: top.position.x, y: pull === 'down' ? -window.innerHeight - 300 : -300 });
    this.stir((b) => pull === 'none' && Body.setVelocity(b, { x: b.velocity.x + (Math.random() - 0.5) * 4, y: b.velocity.y - 1 - Math.random() * 3 }));
  }

  shake() {
    this.stir((b) => {
      Body.setVelocity(b, { x: (Math.random() - 0.5) * 34, y: -9 - Math.random() * 22 });
      Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.34);
    });
  }

  /** Arrow keys drive the minibus. */
  steer(direction: number) {
    this.drive = direction;
    this.wake();
  }

  /** Makes one thing jump, for a click that has nothing else to do. */
  poke(element: HTMLElement) {
    const piece = this.pieces.find((p) => p.element === element);
    if (!piece || piece.body.isStatic) return;
    Sleeping.set(piece.body, false);
    Body.setVelocity(piece.body, { x: (Math.random() - 0.5) * 10, y: this.pull === 'up' ? 14 : -14 });
    Body.setAngularVelocity(piece.body, (Math.random() - 0.5) * 0.25);
    this.wake();
  }

  private stir(push: (body: Matter.Body) => void) {
    this.pieces.forEach(({ body }) => {
      if (body.isStatic) return;
      Sleeping.set(body, false);
      push(body);
    });
    this.wake();
  }

  private grab(e: PointerEvent) {
    const element = (e.target as Element).closest<HTMLElement>('[data-loose]');
    const piece = this.pieces.find((p) => p.element === element);
    if (!piece || this.homing) return;
    this.held.set(e.pointerId, {
      piece, far: false, x: e.clientX, y: e.clientY,
      rope: Constraint.create({ pointA: { x: e.clientX, y: e.clientY }, bodyB: piece.body, pointB: { x: e.clientX - piece.body.position.x, y: e.clientY - piece.body.position.y }, stiffness: 0.16, damping: 0.08, length: 0 }),
    });
  }

  private move(e: PointerEvent) {
    const hand = this.held.get(e.pointerId);
    if (!hand) return;
    const { piece, rope } = hand;
    if (!hand.far && Math.hypot(e.clientX - hand.x, e.clientY - hand.y) > 6) {
      hand.far = true;
      this.free(piece);
      piece.element.classList.add('held');
      Composite.add(this.engine.world, rope);
    }
    rope.pointA = { x: e.clientX, y: Math.min(e.clientY, this.floor() - 4) };
    if (hand.far) Sleeping.set(piece.body, false);
    this.wake();
  }

  private release(e: PointerEvent) {
    const hand = this.held.get(e.pointerId);
    if (!hand) return;
    this.held.delete(e.pointerId);
    hand.piece.element.classList.remove('held');
    if (!hand.far) return;
    this.thrown = performance.now();
    Composite.remove(this.engine.world, hand.rope);
  }

  private free({ body }: Piece) {
    if (!body.isStatic) return;
    Body.setStatic(body, false);
    Sleeping.set(body, false);
  }

  private wake() {
    if (this.frame || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;

    if (this.homing) this.fly(dt);
    else {
      if (this.falling !== null) this.crumble(dt);
      this.bump();
      this.spare += dt * 1000;
      for (let n = 0; this.spare >= 16.6 && n < 3; n++, this.spare -= 16.6) {
        this.forces();
        Engine.update(this.engine, 16.6);
      }
      this.spare = Math.min(this.spare, 16.6);
    }
    this.pieces.forEach((p) => this.place(p));

    const busy = this.homing || this.falling !== null || this.held.size || this.drive || this.pieces.some(({ body }) => !body.isStatic && !body.isSleeping);
    if (busy) this.frame = requestAnimationFrame(this.tick);
    // Shaking the window should still work once everything has settled.
    else setTimeout(() => this.frame === 0 && !this.stop.signal.aborted && this.bump() && this.wake(), 250);
  };

  private crumble(dt: number) {
    const before = this.falling!;
    this.falling = before + dt;
    if (this.falling < 0) return;
    if (before < 0) this.onFall();
    const { innerHeight: h } = window;
    const waiting = this.pieces.filter((p) => p.body.isStatic);
    waiting.forEach((p) => {
      if ((1 - p.y / h) * 0.75 + (Math.abs(p.x * 7) % 10) * 0.03 < this.falling!) {
        this.free(p);
        Body.setVelocity(p.body, { x: (Math.random() - 0.5) * 9, y: -Math.random() * 7 });
        Body.setAngularVelocity(p.body, (Math.random() - 0.5) * 0.16);
      }
    });
    if (!waiting.length) this.falling = null;
  }

  private forces() {
    this.pieces.forEach(({ body, floats, element }) => {
      if (body.isStatic) return;
      if (floats && this.pull === 'down') {
        const depth = body.position.y - 60 - (body.id % 5) * 16;
        const lift = 0.001 + clamp(depth * 0.000005, -0.0003, 0.0003);
        Body.applyForce(body, body.position, { x: Math.sin(this.last / 1700 + body.id) * 0.00002 * body.mass, y: -lift * body.mass });
        Body.setAngularVelocity(body, body.angularVelocity * 0.94);
        Body.setAngle(body, body.angle * 0.985);
      }
      if (element.dataset.loose === 'bus' && this.drive) {
        Sleeping.set(body, false);
        Body.setVelocity(body, { x: clamp(body.velocity.x + this.drive * 0.8, -11, 11), y: body.velocity.y });
        element.style.setProperty('--facing', String(this.drive));
      }
    });
  }

  /** Moving the browser window throws things around. */
  private bump() {
    const dx = window.screenX - this.window.x;
    const dy = window.screenY - this.window.y;
    this.window = { x: window.screenX, y: window.screenY };
    if (Math.abs(dx) + Math.abs(dy) < 3) return false;
    this.pieces.forEach(({ body }) => {
      if (body.isStatic) return;
      Sleeping.set(body, false);
      Body.setVelocity(body, { x: clamp(body.velocity.x - dx * 0.32, -30, 30), y: clamp(body.velocity.y - dy * 0.32, -30, 30) });
    });
    return true;
  }

  private fly(dt: number) {
    const { from } = this.homing!;
    const t = (this.homing!.t += dt);
    let done = true;
    this.pieces.forEach(({ body, x, y }, i) => {
      const k = clamp((t - (i % 12) * 0.03) / 0.85, 0, 1);
      if (k < 1) done = false;
      // Slightly past the spot, then back.
      const e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
      Body.setPosition(body, { x: from[i].x + (x - from[i].x) * e, y: from[i].y + (y - from[i].y) * e });
      Body.setAngle(body, from[i].angle * (1 - e));
    });
    if (done) this.homing = null;
  }

  private place({ element, body, x, y }: Piece) {
    const nervous = this.falling !== null && this.falling < 0 && body.isStatic ? 1 : 0;
    const jx = nervous * (Math.random() - 0.5) * 5;
    const angle = body.angle + nervous * (Math.random() - 0.5) * 0.03;
    element.style.transform = `translate(${(body.position.x - x + jx).toFixed(1)}px, ${(body.position.y - y).toFixed(1)}px) rotate(${angle.toFixed(4)}rad)`;
  }
}

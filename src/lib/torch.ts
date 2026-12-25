/** Darkness with a flashlight in it, drawn on a canvas that lies over the page. */
export class Torch {
  /** 1 when the room is dark, 0 with the lights on. */
  dark = 1;
  uv = false;
  /** Where the light falls, and where it's heading. */
  x: number;
  y: number;
  private toX: number;
  private toY: number;
  private angle = Math.PI / 4;
  private shade = 0;
  private violet = 0;
  private frame = 0;
  private last = 0;
  private stop = new AbortController();

  constructor(
    private canvas: HTMLCanvasElement,
    private body: SVGSVGElement,
    private still: boolean,
    private onMove: (x: number, y: number, radius: number) => void,
  ) {
    this.x = this.toX = window.innerWidth * 0.5;
    this.y = this.toY = window.innerHeight * 0.42;
    const { signal } = this.stop;
    const passive = { signal, passive: true };
    window.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && this.aim(e.clientX, e.clientY), passive);
    window.addEventListener('pointerdown', (e) => this.aim(e.clientX, e.clientY - (e.pointerType === 'mouse' ? 0 : 50)), passive);
    // Touches keep arriving while the page scrolls, so the light follows the finger, a little above it.
    window.addEventListener('touchmove', (e) => this.aim(e.touches[0].clientX, e.touches[0].clientY - 80), passive);
    window.addEventListener('scroll', () => this.wake(), passive);
    window.addEventListener('resize', () => this.resize(), { signal });
    // The keyboard carries the light too.
    document.addEventListener('focusin', (e) => {
      const element = e.target as HTMLElement;
      if (!element.matches(':focus-visible') || element.closest('.kit, .flavors')) return;
      const box = element.getBoundingClientRect();
      this.aim(box.left + Math.min(box.width / 2, 200), box.top + box.height / 2);
    }, { signal });
    this.resize();
  }

  destroy() {
    this.stop.abort();
    cancelAnimationFrame(this.frame);
    this.frame = -1;
  }

  get radius() {
    return Math.min(270, Math.max(150, Math.min(window.innerWidth, window.innerHeight) * 0.33));
  }

  aim(x: number, y: number) {
    this.toX = x;
    this.toY = y;
    this.wake();
  }

  wake() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private resize() {
    // Shadows are soft, so half the pixels are plenty.
    this.canvas.width = Math.ceil(window.innerWidth / 2);
    this.canvas.height = Math.ceil(window.innerHeight / 2);
    this.wake();
  }

  private tick = (now: number) => {
    this.frame = 0;
    const f = Math.min(3, (now - this.last) / 16.67 || 1);
    this.last = now;
    const ease = (speed: number) => (this.still ? 1 : 1 - (1 - speed) ** f);
    this.x += (this.toX - this.x) * ease(0.32);
    this.y += (this.toY - this.y) * ease(0.32);
    this.shade += (this.dark - this.shade) * ease(0.09);
    this.violet += (Number(this.uv) - this.violet) * ease(0.18);

    // The flashlight sits below and right of the light, unless that's off the screen.
    const r = this.radius;
    const dx = this.x > window.innerWidth - r * 1.35 ? -1 : 1;
    const dy = this.y > window.innerHeight - r * 1.35 ? -1 : 1;
    const goal = Math.atan2(dy, dx);
    const turn = Math.atan2(Math.sin(goal - this.angle), Math.cos(goal - this.angle));
    this.angle += turn * ease(0.12);

    this.draw(r);
    this.onMove(this.x, this.y, r);
    const moving = Math.abs(this.toX - this.x) + Math.abs(this.toY - this.y) + Math.abs(turn) * 40 > 0.4;
    const fading = Math.abs(this.dark - this.shade) + Math.abs(Number(this.uv) - this.violet) > 0.004;
    if (moving || fading) this.frame = requestAnimationFrame(this.tick);
  };

  private draw(r: number) {
    const ctx = this.canvas.getContext('2d')!;
    const { x, y, angle, shade, violet } = this;
    const { innerWidth: w, innerHeight: h } = window;
    ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);
    this.body.style.opacity = String(Math.max(0, shade * 1.2 - 0.2));
    if (shade < 0.005) return;

    ctx.fillStyle = `rgba(3, 5, 12, ${0.972 * shade})`;
    ctx.fillRect(0, 0, w, h);

    // The beam, from the lens to the edges of the light.
    const size = w < 700 ? 0.72 : 1;
    const reach = r * (w < 700 ? 1.28 : 1.12);
    const lensX = x + Math.cos(angle) * reach;
    const lensY = y + Math.sin(angle) * reach;
    const side = angle + Math.PI / 2;
    ctx.globalCompositeOperation = 'destination-out';
    const beam = ctx.createLinearGradient(lensX, lensY, x, y);
    beam.addColorStop(0, 'rgba(0,0,0,.5)');
    beam.addColorStop(1, 'rgba(0,0,0,.1)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lensX + Math.cos(side) * 15, lensY + Math.sin(side) * 15);
    ctx.lineTo(x + Math.cos(side) * r * 0.8, y + Math.sin(side) * r * 0.8);
    ctx.lineTo(x - Math.cos(side) * r * 0.8, y - Math.sin(side) * r * 0.8);
    ctx.lineTo(lensX - Math.cos(side) * 15, lensY - Math.sin(side) * 15);
    ctx.fill();

    const pool = ctx.createRadialGradient(x, y, 0, x, y, r * 1.25);
    pool.addColorStop(0, 'rgba(0,0,0,1)');
    pool.addColorStop(0.58, 'rgba(0,0,0,.97)');
    pool.addColorStop(0.76, 'rgba(0,0,0,.6)');
    pool.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.25, 0, 7);
    ctx.fill();

    // Warm bulb, or violet when the second beam is on.
    ctx.globalCompositeOperation = 'source-over';
    const tint = ctx.createRadialGradient(x, y, 0, x, y, r * 1.2);
    tint.addColorStop(0, `rgba(255, 226, 150, ${0.12 * shade * (1 - violet)})`);
    tint.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = tint;
    ctx.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
    if (violet > 0.01) {
      const ray = ctx.createRadialGradient(x, y, 0, x, y, r * 1.3);
      ray.addColorStop(0, `rgba(52, 12, 150, ${0.62 * violet * shade})`);
      ray.addColorStop(0.86, `rgba(34, 4, 104, ${0.74 * violet * shade})`);
      ray.addColorStop(1, 'rgba(30, 0, 90, 0)');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.3, 0, 7);
      ctx.fill();
    }
    this.body.style.transform = `translate(${lensX}px, ${lensY}px) rotate(${angle}rad) scale(${size})`;
  }
}

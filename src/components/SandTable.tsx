import { useCallback, useEffect, useRef, useState } from 'react';
import { Grains } from '@/lib/grains';
import { drawPlace, type Place } from '@/lib/places';
import type { Hour } from '@/lib/postcard';

const LETTERS = ['#ffffff', '#ffd45c', '#ff8a66', '#8fe0b8', '#ffb3cc'];

/** Every pixel gets a slightly different shade, so it looks like sand and not like a screen. */
const toGrains = (c: CanvasRenderingContext2D, cols: number, rows: number) => {
  const { data } = c.getImageData(0, 0, cols, rows);
  const out = new Uint32Array(cols * rows);
  for (let i = 0; i < out.length; i++) {
    const p = i * 4;
    if (data[p + 3] < 110) continue;
    const shade = 0.9 + Math.random() * 0.17;
    const mix = (v: number) => Math.min(255, v * shade) | 0;
    out[i] = (255 << 24) | (mix(data[p + 2]) << 16) | (mix(data[p + 1]) << 8) | mix(data[p]);
  }
  return out;
};

const sheetFor = (g: Grains) => {
  const canvas = document.createElement('canvas');
  canvas.width = g.cols;
  canvas.height = g.rows;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.scale(1 / g.cell, 1 / g.cell);
  return c;
};

const picture = (g: Grains, place: Place, hour: Hour) => {
  const w = g.cols * g.cell;
  const c = sheetFor(g);
  // Beside the résumé on a wide screen, in the middle on a narrow one.
  const sheet = w * 0.06 + 760;
  const focus = place === 'home' ? (w > 760 ? 0.62 : 0.5) : w > 1000 && place !== 'next' ? (sheet + (w - sheet) / 2) / w : place === 'next' && w > 1000 ? 0.7 : 0.5;
  drawPlace(c, place, hour, w, g.rows * g.cell, focus);
  return toGrains(c, g.cols, g.rows);
};

const writing = (g: Grains, text: string) => {
  const w = g.cols * g.cell;
  const h = g.rows * g.cell;
  const c = sheetFor(g);
  const words = (text.trim() || 'type me').split(/\s+/);
  const font = (size: number) => `700 ${size}px Unbounded, Verdana, sans-serif`;
  c.font = font(100);
  // As few lines as fit at the largest size.
  let best = { size: 0, lines: [''] };
  for (let n = 1; n <= words.length; n++) {
    const lines: string[] = [];
    const target = words.join(' ').length / n;
    words.forEach((word) => {
      const last = lines[lines.length - 1];
      if (last === undefined || (last.length + word.length / 2 > target && lines.length < n)) lines.push(word);
      else lines[lines.length - 1] = `${last} ${word}`;
    });
    const size = Math.min(...lines.map((l) => (w * 0.9 * 100) / c.measureText(l).width), (h * 0.58) / lines.length);
    if (size > best.size) best = { size, lines };
  }
  c.font = font(best.size);
  c.textBaseline = 'middle';
  let n = 0;
  best.lines.forEach((l, row) => {
    let x = (w - c.measureText(l).width) / 2;
    [...l].forEach((letter) => {
      c.fillStyle = LETTERS[n++ % LETTERS.length];
      c.fillText(letter, x, h * 0.4 + (row - (best.lines.length - 1) / 2) * best.size * 1.04);
      x += c.measureText(letter).width;
    });
  });
  return toGrains(c, g.cols, g.rows);
};

const matches = (query: string) => window.matchMedia(query).matches;
/** Clicks on these are for the page, not for the sand. */
const PAGE = 'a, button, input, form, p, li, h1, h2, h3, dl, .paper, .bar, .flavors';

interface Props {
  place: Place;
  hour: Hour;
  onNext: () => void;
}

/** The sand behind the page, and what you can do to it. */
const SandTable = ({ place, hour, onNext }: Props) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const writeButton = useRef<HTMLButtonElement>(null);
  const grains = useRef<Grains>();
  const now = useRef({ place, hour });
  now.current = { place, hour };
  const [still] = useState(() => matches('(prefers-reduced-motion: reduce)'));
  const [touch] = useState(() => matches('(hover: none)'));
  const [write, setWrite] = useState(false);
  const [text, setText] = useState('');
  const [played, setPlayed] = useState(false);

  const show = useCallback(() => {
    const g = grains.current;
    if (g) g.paint(picture(g, now.current.place, now.current.hour));
  }, []);

  useEffect(() => {
    const g = new Grains(canvas.current!, {
      still,
      floor: () => (window.innerWidth > 760 ? 0 : 74),
      solids: () => (document.body.classList.contains('writing') ? [] : [...document.querySelectorAll('[data-solid]')].flatMap((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return [...range.getClientRects()].filter((r) => r.width > 8 && r.height > 8 && r.bottom > 0 && r.top < innerHeight)
          .map((r) => ({ left: r.left, right: r.right, top: r.top + r.height * 0.12, bottom: r.bottom - r.height * 0.06 }));
      })),
    });
    grains.current = g;
    const stop = new AbortController();
    const { signal } = stop;
    const at = { x: 0, y: 0, down: false, far: 0 };
    const onSand = ({ target }: Event) => (target as Element).className === 'gap' || !(target as Element).closest?.(PAGE);

    window.addEventListener('pointerdown', (e) => {
      if (!onSand(e)) return;
      Object.assign(at, { x: e.clientX, y: e.clientY, down: true, far: 0 });
    }, { signal });
    window.addEventListener('mousedown', (e) => onSand(e) && e.preventDefault(), { signal });
    window.addEventListener('pointermove', (e) => {
      g.moveHole(e.clientX, e.clientY);
      const dx = e.clientX - at.x;
      const dy = e.clientY - at.y;
      const d = Math.hypot(dx, dy);
      if (d < 3) return;
      if ((at.down || (e.pointerType === 'mouse' && onSand(e))) && d < 400) {
        // Fill the gaps between two moves of a fast hand.
        const n = Math.ceil(d / 14);
        const push = Math.min(2.4, d / 26) / d;
        for (let k = 1; k <= n; k++) g.dig(at.x + (dx * k) / n, at.y + (dy * k) / n, at.down ? 30 : 7, dx * push, dy * push, at.down);
        if (at.down) at.far += d;
      }
      at.x = e.clientX;
      at.y = e.clientY;
    }, { signal, passive: true });
    window.addEventListener('pointerup', (e) => {
      if (at.down && at.far < 8) g.dig(e.clientX, e.clientY, Math.min(130, innerWidth * 0.16), 0, -1.3, true);
      if (at.down) setPlayed(true);
      at.down = false;
    }, { signal });
    window.addEventListener('pointercancel', () => (at.down = false), { signal });
    let waiting = 0;
    window.addEventListener('scroll', () => {
      waiting ||= requestAnimationFrame(() => {
        waiting = 0;
        g.measure();
      });
    }, { signal, passive: true });
    let width = innerWidth;
    window.addEventListener('resize', () => {
      // A phone's address bar sliding away isn't worth starting over for.
      if (innerWidth === width && matches('(hover: none)')) return;
      width = innerWidth;
      g.resize();
      show();
    }, { signal });
    document.addEventListener('visibilitychange', () => g.wake(), { signal });

    const begin = () => {
      if (signal.aborted) return;
      g.measure();
      show();
    };
    Promise.all([document.fonts?.load('700 100px Unbounded')]).then(begin, begin);
    return () => {
      stop.abort();
      g.destroy();
      grains.current = undefined;
    };
  }, [still, show]);

  useEffect(() => {
    if (write) return;
    // Not for every section that flies past on the way to another one.
    const timer = setTimeout(show, 160);
    return () => clearTimeout(timer);
  }, [place, hour, write, show]);

  useEffect(() => {
    document.body.classList.toggle('writing', write);
    grains.current?.measure();
    if (write) field.current?.focus();
    return () => document.body.classList.remove('writing');
  }, [write]);
  useEffect(() => {
    const g = grains.current;
    if (!write || !g) return;
    const timer = setTimeout(() => g.paint(writing(g, text)), text ? 220 : 0);
    return () => clearTimeout(timer);
  }, [write, text]);

  const stopWriting = () => {
    setWrite(false);
    writeButton.current?.focus();
  };

  return (
    <>
      <div className="table" aria-hidden="true"><canvas ref={canvas} /></div>
      {!still && !played && !write && <p className="tip" aria-hidden="true">{touch ? 'Tap the picture' : 'Click the picture, or drag through it'}</p>}
      {write && (
        <form className="pen" onSubmit={(e) => {
          e.preventDefault();
          grains.current?.dig(innerWidth / 2, innerHeight * 0.4, 150, 0, -1, true);
        }} onKeyDown={(e) => {
          if (e.key !== 'Escape') return;
          e.preventDefault();
          stopWriting();
        }}>
          <label className="sr-only" htmlFor="word">Words for the sand to spell</label>
          <input id="word" ref={field} maxLength={40} autoComplete="off" placeholder="Type anything" value={text} onChange={(e) => setText(e.target.value)} />
          <button type="button" onClick={stopWriting}>Back</button>
        </form>
      )}
      <div ref={bar} className="bar" role="group" aria-label="Play with the sand">
        {!still && <button type="button" onClick={() => grains.current?.storm()}>Storm</button>}
        {!still && <button type="button" onClick={() => grains.current?.hole(innerWidth * 0.6, innerHeight * 0.42)}>Black hole</button>}
        <button ref={writeButton} type="button" aria-pressed={write} onClick={() => setWrite(!write)}>Write</button>
        <button type="button" onClick={() => {
          setWrite(false);
          onNext();
        }}>Next picture</button>
      </div>
    </>
  );
};

export default SandTable;

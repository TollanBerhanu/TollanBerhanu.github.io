import { clamp } from './sky';

export interface Box { x: number; y: number; w: number; h: number }
export interface Arrangement {
  boxes: Record<string, Box>;
  /** Text sizes, in pixels. */
  name: number;
  slip: number;
  bag: number;
  label: number;
}
interface Contents { words: string[]; intro: string; pills: string[]; photos: number; frames: number; bags: string[] }

const DISPLAY = '700 100px Unbounded, Verdana, sans-serif';
const text = (weight: number) => `${weight} 100px "Public Sans", sans-serif`;

/** How many lines a paragraph takes. */
const wrap = (words: string[], width: number, measure: (t: string) => number) => {
  let lines = 1;
  let line = '';
  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (measure(next) > width && line) {
      lines++;
      line = word;
    } else line = next;
  });
  return lines;
};

/** Sets everything out neatly on one screen, `floor` pixels high, before it all comes loose. */
export const arrange = (w: number, floor: number, { words, intro, pills, photos, frames, bags }: Contents, measure: (t: string, font: string) => number): Arrangement => {
  const boxes: Record<string, Box> = {};
  const small = w < 860;
  const m = small ? 14 : Math.max(28, w * 0.03);
  const gap = small ? 7 : clamp(w * 0.011, 10, 20);

  // The name, letter by letter
  const widest = Math.max(...words.map((word) => [...word].reduce((sum, letter) => sum + measure(letter, DISPLAY), 0))) / 100;
  const column = small ? w - m * 2 : w * 0.38;
  const name = Math.min(small ? (w - m * 2 - 62) / widest : column / widest, floor * (small ? 0.092 : 0.155));
  let y = small ? 14 : Math.max(24, floor * 0.045);
  words.forEach((word, row) => {
    let x = m;
    [...word].forEach((letter, i) => {
      const width = (measure(letter, DISPLAY) / 100) * name;
      boxes[`letter${row}-${i}`] = { x, y, w: width, h: name * 0.94 };
      x += width;
    });
    y += name * 0.98;
  });

  // The introduction and the links
  y += small ? 4 : floor * 0.02;
  const slip = small ? clamp(floor * 0.0205, 12, 14) : clamp(Math.min(w * 0.0122, floor * 0.0225), 13, 19);
  const pad = small ? 11 : 17;
  const paperWidth = Math.min(column, slip * 34);
  const lines = wrap(intro.split(' '), paperWidth - pad * 2 - 4, (t) => (measure(t, text(500)) / 100) * slip);
  boxes.slip = { x: m, y, w: paperWidth, h: lines * slip * 1.42 + pad * 1.6 };
  y += boxes.slip.h + (small ? 8 : floor * 0.022);
  const pillHeight = small ? 36 : 42;
  let px = m;
  pills.forEach((pill, i) => {
    const width = (measure(pill, text(700)) / 100) * (small ? 14 : 16) + (small ? 24 : 36);
    boxes[`pill${i}`] = { x: px, y, w: width, h: pillHeight };
    px += width + 7;
  });
  y += pillHeight + (small ? 10 : 0);

  // Luggage goes in from the bottom, as many rows as it takes. On phones, as many as fit.
  const bag = small ? 13 : 15;
  const bagHeight = small ? 28 : 33;
  const rows: { i: number; w: number }[][] = [[]];
  let used = 0;
  bags.forEach((label, i) => {
    const width = (measure(label, text(700)) / 100) * bag + (small ? 19 : 27);
    if (used + width > w - m * 2) {
      rows.push([]);
      used = 0;
    }
    rows[rows.length - 1].push({ i, w: width });
    used += width + 7;
  });
  const rowStep = bagHeight + (small ? 11 : 14);
  const shown = small ? rows.slice(0, 2) : rows;
  const bagsTop = floor - shown.length * rowStep;
  shown.forEach((row, r) => {
    let x = (w - row.reduce((sum, b) => sum + b.w + 7, -7)) / 2;
    row.forEach((b) => {
      boxes[`bag${b.i}`] = { x, y: bagsTop + r * rowStep + rowStep - bagHeight - 2, w: b.w, h: bagHeight };
      x += b.w + 7;
    });
  });

  // Pictures: jobs in a grid, projects in a row with the minibus at the end
  const label = small ? 11 : clamp(w * 0.0098, 12, 16);
  const strip = label * 1.3 + (small ? 8 : 12);
  if (small) {
    const each = (bagsTop - y - gap * 4) / 4;
    const width = (w - m * 2 - gap * 2) / 3;
    for (let i = 0; i < photos; i++) boxes[`photo${i}`] = { x: m + (i % 3) * (width + gap), y: y + Math.floor(i / 3) * (each + gap), w: width, h: each };
    for (let i = 0; i <= frames; i++) {
      const box = { x: m + (i % 3) * (width + gap), y: y + (2 + Math.floor(i / 3)) * (each + gap), w: width, h: each };
      boxes[i < frames ? `frame${i}` : 'van'] = i < frames ? box : { x: box.x + box.w - each * 1.45, y: box.y + each * 0.08, w: each * 1.45, h: each * 0.92 };
    }
  } else {
    const frameHeight = floor * 0.2;
    const frameTop = bagsTop - frameHeight - floor * 0.012;
    const frameWidth = Math.min(((frameHeight - strip) * 400) / 250 + 14, (w - m * 2 - gap * frames) / (frames + 1));
    const van = Math.min(frameWidth, frameHeight * 1.5);
    const between = (w - m * 2 - frameWidth * frames - van) / frames;
    for (let i = 0; i < frames; i++) boxes[`frame${i}`] = { x: m + i * (frameWidth + between), y: frameTop, w: frameWidth, h: frameHeight };
    boxes.van = { x: w - m - van, y: frameTop + frameHeight - van / 1.57, w: van, h: van / 1.57 };
    const left = m + Math.max(column, px - m) + w * 0.03;
    const top = floor * 0.115;
    const width = (w - m - left - gap * 2) / 3;
    const height = (frameTop - gap * 1.6 - top - gap) / 2;
    for (let i = 0; i < photos; i++) boxes[`photo${i}`] = { x: left + (i % 3) * (width + gap), y: top + Math.floor(i / 3) * (height + gap), w: width, h: height };
  }

  const sun = small ? 46 : floor * 0.092;
  boxes.sun = { x: small ? w - m - sun : w * 0.45, y: small ? 66 : floor * 0.018, w: sun, h: sun };
  const cloud = small ? 0.66 : 1;
  (small ? [[w - 132, 76]] : [[w * 0.56, floor * 0.035], [w * 0.67, floor * 0.022], [w * 0.78, floor * 0.04]]).forEach(([x, cy], i) => (boxes[`cloud${i}`] = { x, y: cy, w: 92 * cloud, h: 40 * cloud }));
  return { boxes, name, slip, bag, label };
};

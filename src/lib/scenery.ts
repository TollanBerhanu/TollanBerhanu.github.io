/** Drawings for the road trip. The ground is y = 0, up is negative, and the light comes from the left. */

type C = CanvasRenderingContext2D;
type Point = [number, number];

export const poly = (c: C, fill: string, ...points: Point[]) => {
  c.fillStyle = fill;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.fill();
};
export const box = (c: C, fill: string, x: number, y: number, w: number, h: number, r = 0) => {
  c.fillStyle = fill;
  c.beginPath();
  if (r) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
  c.fill();
};
export const dot = (c: C, fill: string, x: number, y: number, rx: number, ry = rx) => {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, 7);
  c.fill();
};
export const line = (c: C, stroke: string, width: number, ...points: Point[]) => {
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};
/** Runs a drawing at a place and size. */
export const at = (c: C, x: number, y: number, size: number, draw: () => void) => {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  draw();
  c.restore();
};
const windows = (c: C, x: number, y: number, cols: number, rows: number, dx: number, dy: number, w: number, h: number, on: string, off = on) => {
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) box(c, (i * 7 + j * 5) % 3 ? on : off, x + i * dx, y + j * dy, w, h);
};

// ------------------------------------------------------------------ plants

export const tree = (c: C, trunk = '#6b4a2f', dark = '#2f6b3c', light = '#4a9150') => {
  box(c, trunk, -7, -70, 14, 72);
  dot(c, dark, 6, -112, 58, 52);
  dot(c, light, -10, -122, 46, 40);
  dot(c, '#ffffff1c', -22, -134, 22, 16);
};
const coffee = (c: C) => {
  dot(c, '#23592f', 4, -30, 42, 34);
  dot(c, '#3b8145', -6, -37, 33, 26);
  ([[-26, -30], [-10, -48], [8, -24], [22, -42], [28, -18], [-14, -16], [6, -44]] as Point[]).forEach(([x, y]) => dot(c, '#e0392f', x, y, 4.5));
};
export const bush = (c: C) => {
  dot(c, '#24513f', 8, -26, 46, 30);
  dot(c, '#3a7457', -8, -32, 36, 23);
};
export const pine = (c: C, dark = '#24513f', light = '#3a7457') => {
  box(c, '#5a3f2b', -6, -20, 12, 22);
  [0, 1, 2].forEach((i) => {
    const y = -16 - i * 42;
    const w = 50 - i * 11;
    poly(c, dark, [-w, y], [w, y], [0, y - 72]);
    poly(c, light, [-w, y], [-w * 0.1, y], [0, y - 72]);
  });
};
const palm = (c: C) => {
  c.strokeStyle = '#6a4a3a';
  c.lineWidth = 12;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(14, -110, 0, -214);
  c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    const x = Math.cos(a) * 84;
    c.fillStyle = i < 3 ? '#4a7a45' : '#2f5c3a';
    c.beginPath();
    c.moveTo(0, -214);
    c.quadraticCurveTo(x * 0.55, -262 + Math.sin(a) * 26, x, -196 + Math.sin(a) * 44);
    c.quadraticCurveTo(x * 0.5, -232 + Math.sin(a) * 18, 0, -206);
    c.fill();
  }
};

// ---------------------------------------------------------------- buildings

const tukul = (c: C) => {
  box(c, '#c98f56', -62, -66, 124, 66);
  box(c, '#a66f3d', 14, -66, 48, 66);
  box(c, '#4a2f20', -18, -46, 30, 46);
  poly(c, '#b98a42', [-92, -54], [92, -54], [0, -146]);
  poly(c, '#e0b461', [-92, -54], [-4, -54], [0, -146]);
  line(c, '#8b6430', 2.5, [-56, -56], [0, -144], [-24, -56]);
  line(c, '#8b6430', 2.5, [30, -56], [0, -144], [60, -56]);
};
const university = (c: C) => {
  box(c, '#e9d8b4', -230, -150, 460, 150);
  box(c, '#cdb98f', 60, -150, 170, 150);
  poly(c, '#b8503c', [-244, -150], [244, -150], [214, -182], [-214, -182]);
  windows(c, -206, -124, 5, 2, 38, 58, 20, 34, '#4a7088');
  windows(c, 82, -124, 4, 2, 38, 58, 20, 34, '#3d5e73');
  box(c, '#f4e7c9', -44, -262, 88, 262);
  box(c, '#d8c49b', 14, -262, 30, 262);
  poly(c, '#b8503c', [-56, -262], [56, -262], [0, -330]);
  poly(c, '#d96a52', [-56, -262], [-6, -262], [0, -330]);
  dot(c, '#fff', 0, -214, 27);
  line(c, '#2c2f3a', 4, [0, -232], [0, -214], [12, -208]);
  c.fillStyle = '#6b3a2c';
  c.beginPath();
  c.roundRect(-22, -74, 44, 74, [22, 22, 0, 0]);
  c.fill();
};
const tower = (c: C, w: number, h: number, wall: string, shade: string, glass: string) => {
  box(c, wall, -w / 2, -h, w, h);
  box(c, shade, w * 0.2, -h, w * 0.3, h);
  windows(c, -w / 2 + 11, -h + 16, Math.floor((w - 14) / 21), Math.floor((h - 26) / 27), 21, 27, 12, 15, glass, '#ffe9a8');
};
const gabled = (c: C, w: number, h: number, wall: string, shade: string, kind: number) => {
  const l = -w / 2;
  box(c, wall, l, -h, w, h);
  if (kind === 0) {
    poly(c, wall, [l, -h], [l, -h - 16], [l + 14, -h - 16], [l + 14, -h - 34], [l + 28, -h - 34], [l + 28, -h - 52], [-l - 28, -h - 52], [-l - 28, -h - 34], [-l - 14, -h - 34], [-l - 14, -h - 16], [-l, -h - 16], [-l, -h]);
  } else if (kind === 1) {
    c.beginPath();
    c.moveTo(l, -h);
    c.quadraticCurveTo(-w * 0.18, -h - 8, -w * 0.18, -h - 50);
    c.quadraticCurveTo(0, -h - 72, w * 0.18, -h - 50);
    c.quadraticCurveTo(w * 0.18, -h - 8, -l, -h);
    c.fill();
  } else poly(c, wall, [l - 5, -h], [-l + 5, -h], [0, -h - 58]);
  box(c, shade, w * 0.32, -h, w * 0.18, h);
  dot(c, '#fff', 0, -h - 20, 7);
  for (let y = -h + 16; y < -70; y += 50) {
    [-0.3, 0, 0.3].forEach((k) => {
      box(c, '#fff', k * w - 10, y, 20, 32);
      box(c, (y + k * 10) % 4 < 1 ? '#ffe3a0' : '#3d5568', k * w - 7, y + 3, 14, 26);
    });
  }
  box(c, '#2a4a3f', -13, -46, 26, 46);
  box(c, '#fff', -15, -52, 30, 6);
};
const windmill = (c: C, time: number) => {
  poly(c, '#7a5a48', [-46, 0], [46, 0], [28, -160], [-28, -160]);
  poly(c, '#94705a', [-46, 0], [-8, 0], [-6, -160], [-28, -160]);
  c.fillStyle = '#3b4a44';
  c.beginPath();
  c.arc(0, -160, 32, Math.PI, 0);
  c.fill();
  box(c, '#f4e3bd', -10, -110, 20, 26);
  box(c, '#4b352a', -13, -44, 26, 44);
  c.save();
  c.translate(0, -166);
  c.rotate(time * 0.5);
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    line(c, '#4b352a', 6, [0, 0], [0, -128]);
    box(c, '#fff7e4', 2, -126, 26, 92);
    line(c, '#b59f80', 2, [2, -104], [28, -104]);
    line(c, '#b59f80', 2, [2, -80], [28, -80], [28, -56], [2, -56]);
  }
  c.restore();
  dot(c, '#4b352a', 0, -166, 8);
};
const bicycle = (c: C) => {
  c.strokeStyle = '#20242c';
  c.lineWidth = 3;
  [-22, 22].forEach((x) => {
    c.beginPath();
    c.arc(x, -16, 15, 0, 7);
    c.stroke();
  });
  line(c, '#d2402f', 4, [-22, -16], [-6, -40], [16, -40], [-2, -16], [-22, -16]);
  line(c, '#d2402f', 4, [22, -16], [15, -50], [24, -52]);
  line(c, '#20242c', 4, [-6, -40], [-8, -48], [-14, -48]);
};
const falls = (c: C, time: number) => {
  poly(c, '#6b7a80', [-420, 6], [420, 6], [420, -48], [330, -60], [120, -56], [-100, -64], [-330, -58], [-420, -46]);
  box(c, '#5fb2d6', -400, -58, 800, 60);
  for (let i = 0; i < 40; i++) {
    const x = -392 + i * 20;
    const k = (time * 1.6 + ((i * 37) % 17) / 17) % 1;
    box(c, i % 3 ? '#ffffffb0' : '#ffffff70', x, -56 + k * 24, 7, 30, 3);
  }
  for (let i = 0; i < 22; i++) dot(c, '#ffffffc8', -390 + i * 37, 2 + Math.sin(time * 3 + i) * 3, 24, 10);
  ([[-270, 46], [-60, 38], [160, 50], [330, 34]] as Point[]).forEach(([x, r]) => {
    dot(c, '#4f5c62', x, -4, r, r * 0.55);
    dot(c, '#7d8c92', x - 6, -10, r * 0.7, r * 0.3);
  });
};
const barn = (c: C) => {
  box(c, '#b23a30', -80, -86, 160, 86);
  box(c, '#8c2a24', 30, -86, 50, 86);
  poly(c, '#5a6068', [-94, -84], [-60, -128], [0, -152], [60, -128], [94, -84]);
  poly(c, '#7a828c', [-94, -84], [-60, -128], [0, -152], [0, -84]);
  box(c, '#fff', -30, -58, 60, 58);
  box(c, '#b23a30', -26, -54, 52, 54);
  line(c, '#fff', 4, [-26, -54], [26, 0]);
  line(c, '#fff', 4, [26, -54], [-26, 0]);
};
const laboratory = (c: C, time: number) => {
  box(c, '#d7d2c8', -260, -78, 520, 78);
  box(c, '#aca698', 90, -78, 170, 78);
  windows(c, -240, -56, 14, 1, 36, 30, 24, 18, '#ffe19a', '#5d6f86');
  c.fillStyle = '#efece4';
  c.beginPath();
  c.arc(-110, -78, 84, Math.PI, 0);
  c.fill();
  c.fillStyle = '#c4beb1';
  c.beginPath();
  c.arc(-110, -78, 84, -0.9, 0);
  c.lineTo(-92, -78);
  c.fill();
  box(c, '#bdb7aa', -196, -84, 172, 8);
  box(c, '#cdc7ba', 128, -220, 34, 150);
  box(c, '#a19b8d', 148, -220, 14, 150);
  [-196, -160].forEach((y) => box(c, '#c74a38', 128, y, 34, 14));
  for (let i = 0; i < 5; i++) {
    const k = (time * 0.12 + i / 5) % 1;
    c.globalAlpha = (1 - k) * 0.55;
    dot(c, '#fff', 146 + k * 90, -232 - k * 120, 12 + k * 30);
  }
  c.globalAlpha = 1;
};
const sagebrush = (c: C) => {
  dot(c, '#71805e', 0, -12, 30, 17);
  dot(c, '#94a37a', -7, -17, 21, 12);
};
const office = (c: C) => {
  box(c, '#38406b', -250, -150, 500, 150);
  for (let j = 0; j < 3; j++) {
    box(c, '#ffb870', -242, -142 + j * 48, 484, 32);
    box(c, '#ff9a5c', 60, -142 + j * 48, 182, 32);
    for (let i = 0; i < 12; i++) box(c, '#38406b', -204 + i * 40, -142 + j * 48, 5, 32);
  }
  box(c, '#252b4d', -40, -58, 80, 58);
  box(c, '#ffe3a8', -32, -50, 30, 50);
  box(c, '#ffe3a8', 3, -50, 30, 50);
};
const billboard = (c: C) => {
  box(c, '#4a4f70', -112, -130, 14, 130);
  box(c, '#4a4f70', 98, -130, 14, 130);
  box(c, '#10142c', -196, -300, 392, 182, 8);
  box(c, '#ffd45c', -186, -290, 372, 162, 4);
  c.fillStyle = '#10142c';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '700 38px Unbounded, Verdana, sans-serif';
  c.fillText('Your name', 0, -232, 340);
  c.fillText('here?', 0, -186, 340);
};
export const sign = (c: C, name: string) => {
  c.font = '700 25px "Public Sans", sans-serif';
  const w = c.measureText(name).width + 44;
  box(c, '#7d8590', -4, -96, 8, 98);
  box(c, '#fff', -w / 2, -142, w, 54, 8);
  box(c, '#16704a', -w / 2 + 4, -138, w - 8, 46, 5);
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(name, 0, -114);
};

/** The scene around each stop. `x` is measured from the stop. */
export const scenes = {
  jimma(c: C) {
    ([[-420, 1.15], [-330, 0.9], [760, 1.05], [900, 1.2]] as Point[]).forEach(([x, s]) => at(c, x, 0, s, () => tree(c)));
    at(c, 420, 0, 1.05, () => university(c));
    at(c, -170, 2, 0.95, () => tukul(c));
    at(c, 40, 6, 1.15, () => tukul(c));
    [-520, -250, -70, 150, 700, 830, 980, 1070, 1200, 1290].forEach((x, i) => at(c, x, 8, 0.9 + (i % 3) * 0.12, () => coffee(c)));
    at(c, 1420, 0, 1.1, () => tree(c));
  },
  addis(c: C) {
    ([[-380, 90, 200, '#d9c3a0', '#b79f7b'], [-250, 120, 320, '#c7d3da', '#9fb0ba'], [-110, 92, 250, '#e3a679', '#c0835a'], [30, 130, 400, '#9fc3cf', '#739fae'], [180, 104, 280, '#e9dcc0', '#c7b691'], [320, 124, 350, '#c98a72', '#a56a55'], [450, 96, 220, '#d5dbe0', '#acb6bd']] as [number, number, number, string, string][])
      .forEach(([x, w, h, wall, shade]) => at(c, x, 0, 1, () => tower(c, w, h, wall, shade, '#476a80')));
    // The light rail
    [-440, -270, -100, 70, 240, 410, 580].forEach((x) => box(c, '#b7b3a8', x - 9, -92, 18, 92));
    box(c, '#cfcabd', -520, -106, 1180, 18);
    box(c, '#fff', -190, -148, 330, 42, 9);
    box(c, '#1f8a55', -190, -124, 330, 8);
    windows(c, -176, -142, 14, 1, 22.5, 1, 15, 14, '#3b4f60');
    [-600, 640, 760].forEach((x, i) => at(c, x, 0, 0.9 + i * 0.1, () => tree(c, '#8a7a66', '#48795a', '#6fa07a')));
  },
  amsterdam(c: C, time: number) {
    at(c, -520, 0, 1.25, () => windmill(c, time));
    ([[-330, 96, 210, '#8c3b30', '#6e2a22', 0], [-232, 88, 240, '#e6d2a6', '#c4ae7f', 1], [-134, 98, 205, '#30475e', '#223447', 2], [-34, 92, 255, '#b9603f', '#94472c', 1], [62, 90, 215, '#dfe3df', '#b9bfba', 0], [160, 96, 245, '#5c7a5f', '#456048', 2], [258, 90, 210, '#a03e3a', '#7f2d2a', 1], [354, 92, 235, '#e2b96b', '#bf974d', 0]] as [number, number, number, string, string, number][])
      .forEach(([x, w, h, wall, shade, kind]) => at(c, x, 0, 1.12, () => gabled(c, w, h, wall, shade, kind)));
    [-620, 470, 520].forEach((x) => at(c, x, 8, 1, () => bicycle(c)));
    for (let i = 0; i < 26; i++) {
      const x = 600 + i * 11;
      line(c, '#3f7d3f', 2.5, [x, 8], [x, -12 - (i % 3) * 4]);
      dot(c, ['#ff5a4a', '#ffd23f', '#ff8fb8'][i % 3], x, -16 - (i % 3) * 4, 5, 7);
    }
  },
  idaho(c: C, time: number) {
    [-560, -480, -430, 520, 600, 690].forEach((x, i) => at(c, x, -10, 1 + (i % 3) * 0.24, () => pine(c)));
    at(c, 30, 0, 1, () => falls(c, time));
    at(c, 880, 0, 1.15, () => barn(c));
    // Potatoes, of course
    for (let i = 0; i < 9; i++) dot(c, i % 2 ? '#b98a55' : '#d1a368', 1010 + i * 17, 2 - (i % 3) * 5, 11, 8);
  },
  lab(c: C, time: number) {
    at(c, 40, 0, 1.2, () => laboratory(c, time));
    [-520, -400, -330, 390, 470, 560, 700, 830].forEach((x, i) => at(c, x, 8, 0.8 + (i % 3) * 0.25, () => sagebrush(c)));
  },
  sunnyvale(c: C) {
    at(c, 60, 0, 1.2, () => office(c));
    ([[-470, 1.15], [-350, 0.95], [420, 1.05], [540, 1.25], [680, 0.95]] as Point[]).forEach(([x, s]) => at(c, x, 4, s, () => palm(c)));
  },
  next(c: C) {
    at(c, 150, 0, 1, () => billboard(c));
    [-420, -300, 420].forEach((x, i) => at(c, x, 0, 1 + i * 0.12, () => pine(c, '#101935', '#1c2850')));
  },
};

// ----------------------------------------------------------------- vehicles

/** A blue and white minibus, like the ones in Addis. The wheels touch y = 0. */
export const minibus = (c: C, roll: number, night: number, luggage: number, sway: number) => {
  dot(c, '#0004', 0, 2, 112, 8);
  if (night > 0.05) {
    const beam = c.createLinearGradient(100, 0, 380, 0);
    beam.addColorStop(0, `rgba(255, 236, 160, ${0.55 * night})`);
    beam.addColorStop(1, 'rgba(255, 236, 160, 0)');
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(98, -44);
    c.lineTo(390, -96);
    c.lineTo(390, 6);
    c.lineTo(98, -30);
    c.fill();
  }
  // One bag on the roof for each skill
  const colors = ['#d2402f', '#ffd23f', '#3f9f6a', '#8a5a3c', '#6f86ff', '#ff8f5a'];
  for (let i = 0; i < luggage; i++) {
    const row = Math.floor(i / 6);
    const y = -122 - row * 19;
    box(c, colors[(i * 5 + row) % 6], -78 + (i % 6) * 23 + row * 5 + sway * (row + 1) * 1.5, y, 21, 18, 3);
    box(c, '#0003', -78 + (i % 6) * 23 + row * 5 + sway * (row + 1) * 1.5, y + 11, 21, 7, 3);
  }
  line(c, '#3a3f4c', 4, [-82, -103], [64, -103]);
  c.fillStyle = '#f7f8fa';
  c.beginPath();
  c.moveTo(-100, -16);
  c.lineTo(-100, -86);
  c.quadraticCurveTo(-98, -102, -84, -102);
  c.lineTo(56, -102);
  c.quadraticCurveTo(70, -100, 80, -76);
  c.lineTo(88, -56);
  c.quadraticCurveTo(103, -52, 104, -40);
  c.lineTo(104, -16);
  c.fill();
  c.fillStyle = '#1c6fc4';
  c.beginPath();
  c.moveTo(-100, -12);
  c.lineTo(-100, -54);
  c.lineTo(88, -54);
  c.quadraticCurveTo(103, -50, 104, -40);
  c.lineTo(104, -12);
  c.fill();
  box(c, '#14549a', -100, -24, 204, 12);
  box(c, '#fff', -100, -57, 188, 4);
  c.fillStyle = '#243447';
  c.beginPath();
  c.moveTo(38, -60);
  c.lineTo(38, -92);
  c.lineTo(54, -92);
  c.quadraticCurveTo(62, -90, 76, -60);
  c.fill();
  [-90, -48, -6].forEach((x) => box(c, '#243447', x, -92, 36, 32, 4));
  dot(c, '#8b5a3c', 48, -70, 8);
  dot(c, '#17171c', 48, -76, 8.5, 5);
  poly(c, '#ffffff30', [-84, -60], [-72, -92], [-62, -92], [-74, -60]);
  poly(c, '#ffffff30', [0, -60], [12, -92], [20, -92], [8, -60]);
  line(c, '#0f4681', 2, [34, -90], [34, -14]);
  line(c, '#0f4681', 2, [-8, -52], [-8, -14]);
  box(c, '#fff', 22, -45, 9, 4, 2);
  dot(c, '#fff2b8', 99, -38, 6, 8);
  box(c, '#ff5a4a', -102, -46, 6, 14, 2);
  box(c, '#2a2e38', -106, -16, 214, 7, 3);
  [-60, 66].forEach((x) => {
    dot(c, '#0f4681', x, -18, 24, 22);
    dot(c, '#1b1d24', x, -18, 19);
    dot(c, '#c6ccd6', x, -18, 9);
    line(c, '#7d8590', 3, [x - Math.cos(roll) * 8, -18 - Math.sin(roll) * 8], [x + Math.cos(roll) * 8, -18 + Math.sin(roll) * 8]);
  });
};

export const boat = (c: C) => {
  c.fillStyle = '#c23a2f';
  c.beginPath();
  c.moveTo(-150, 0);
  c.lineTo(150, 0);
  c.quadraticCurveTo(142, 52, 104, 58);
  c.lineTo(-108, 58);
  c.quadraticCurveTo(-140, 50, -150, 0);
  c.fill();
  box(c, '#8c2620', -134, 40, 260, 18, 6);
  box(c, '#fff', -150, -4, 300, 12);
  box(c, '#e9e2cf', -146, -6, 292, 5);
  [-96, -48, 0, 48, 96].forEach((x) => dot(c, '#2c2f3a', x, 24, 7));
  line(c, '#fff', 4, [-146, -4], [-146, -34]);
  line(c, '#fff', 4, [146, -4], [146, -34]);
};

export const cow = (c: C, step: number) => {
  dot(c, '#0003', 0, 2, 62, 6);
  [-38, -24, 26, 40].forEach((x, i) => line(c, i % 2 ? '#7a4a2c' : '#94603c', 9, [x, -34], [x + Math.sin(step + i * 2) * 7, 0]));
  c.fillStyle = '#a9693f';
  c.beginPath();
  c.roundRect(-56, -78, 110, 48, 20);
  c.fill();
  dot(c, '#c28255', 28, -80, 22, 18);
  dot(c, '#f4e6d2', -20, -56, 20, 13);
  line(c, '#7a4a2c', 5, [-55, -66], [-66, -40], [-62, -26]);
  c.fillStyle = '#a9693f';
  c.beginPath();
  c.roundRect(48, -104, 32, 46, 12);
  c.fill();
  box(c, '#e9c9a8', 52, -74, 30, 17, 8);
  line(c, '#efe6d0', 6, [54, -102], [44, -128], [52, -144]);
  line(c, '#efe6d0', 6, [74, -102], [86, -128], [80, -144]);
  dot(c, '#17171c', 70, -88, 3.5);
  dot(c, '#7a4a2c', 44, -96, 11, 5);
};

/** Someone pouring coffee from a jebena, the clay pot, under an awning. */
export const coffeeStand = (c: C, time: number, pouring: boolean) => {
  dot(c, '#0002', 0, 3, 108, 7);
  line(c, '#6b4a2f', 6, [-84, 0], [-84, -124]);
  line(c, '#6b4a2f', 6, [84, 0], [84, -124]);
  for (let i = 0; i < 8; i++) {
    const x = -96 + i * 24;
    poly(c, ['#2f9e55', '#ffd23f', '#e0433a'][i % 3], [x, -150], [x + 24, -150], [x + 24, -118], [x, -118]);
    dot(c, ['#2f9e55', '#ffd23f', '#e0433a'][i % 3], x + 12, -118, 12, 8);
  }
  box(c, '#4f3524', -100, -156, 200, 9, 4);
  // The cook, in a white dress with a colored hem
  poly(c, '#fffaf0', [-46, 0], [6, 0], [-6, -62], [-34, -62]);
  poly(c, '#2f9e55', [-46, 0], [6, 0], [4, -9], [-44, -9]);
  box(c, '#ffd23f', -43, -13, 46, 4);
  dot(c, '#7a4a30', -20, -76, 12, 14);
  dot(c, '#1d1512', -21, -84, 14, 10);
  dot(c, '#1d1512', -32, -76, 5, 10);
  const lift = pouring ? -14 : 0;
  line(c, '#7a4a30', 7, [-12, -56], [10, -50 + lift * 0.4], [26, -58 + lift]);
  // Table and cups
  box(c, '#8b5e3a', 8, -34, 78, 7, 3);
  line(c, '#6b4429', 5, [16, -28], [16, 0]);
  line(c, '#6b4429', 5, [78, -28], [78, 0]);
  [46, 60, 74].forEach((x) => {
    box(c, '#fff', x - 5, -42, 10, 8, 3);
    box(c, '#e0433a', x - 5, -39, 10, 2);
  });
  at(c, 28, -62 + lift, 1, () => {
    c.rotate(pouring ? 0.55 : 0);
    dot(c, '#231815', 0, 6, 13, 12);
    poly(c, '#231815', [-4, -2], [4, -2], [3, -20], [-3, -20]);
    line(c, '#231815', 4, [10, 2], [20, -6]);
    line(c, '#231815', 3.5, [-4, -16], [-14, -8], [-11, 4]);
  });
  if (pouring) line(c, '#4a2413', 3, [46, -70], [46, -42]);
  for (let i = 0; i < 4; i++) {
    const k = (time * 0.5 + i / 4) % 1;
    c.globalAlpha = (1 - k) * 0.6;
    dot(c, '#fff', 56 + Math.sin(k * 6 + i) * 6, -48 - k * 46, 4 + k * 7);
  }
  c.globalAlpha = 1;
};

/** Someone on a bicycle who isn't going to let the rain stop them. */
export const cyclist = (c: C, time: number) => {
  const spin = time * 7;
  dot(c, '#0002', 0, 2, 46, 5);
  [-26, 26].forEach((x) => {
    c.strokeStyle = '#20242c';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(x, -17, 17, 0, 7);
    c.stroke();
    line(c, '#5d6470', 1.5, [x - Math.cos(spin) * 15, -17 - Math.sin(spin) * 15], [x + Math.cos(spin) * 15, -17 + Math.sin(spin) * 15]);
  });
  line(c, '#e07a2c', 4, [-26, -17], [-8, -42], [18, -42], [0, -17], [-26, -17]);
  line(c, '#e07a2c', 4, [26, -17], [17, -52], [27, -55]);
  const [fx, fy] = [Math.cos(spin) * 9, -17 + Math.sin(spin) * 9];
  line(c, '#2b3a63', 8, [-9, -54], [8, -38], [fx, fy]);
  line(c, '#d6483c', 15, [-8, -58], [2, -84]);
  dot(c, '#e8b48c', 6, -103, 10, 11);
  dot(c, '#5a3a22', 4, -109, 11, 8);
  line(c, '#d6483c', 6, [2, -80], [16, -72], [24, -56]);
  // An umbrella in the other hand
  line(c, '#d6483c', 6, [0, -82], [12, -92]);
  line(c, '#20242c', 3, [12, -88], [10, -146]);
  c.fillStyle = '#ffd23f';
  c.beginPath();
  c.ellipse(10, -136, 48, 30, 0, Math.PI, 0);
  c.fill();
  c.fillStyle = '#e3a91c';
  c.beginPath();
  c.ellipse(10, -136, 17, 30, 0, Math.PI, 0);
  c.fill();
};

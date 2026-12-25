import { stops, type Stop } from '@/content/roadTrip';
import { FRAME, HOUR_LIGHT, HOUR_SUN, TREES, type Hour } from './postcard';
import { at, box, bush, minibus, pine, scenes } from './scenery';
import { clamp, drawDusk, drawRoad, drawSky, lights, type Light } from './sky';

/** "home" is the landscape from the top of the homepage. The rest are the stops of the road trip. */
export type Place = 'home' | Stop['id'];
/** In the order of the résumé, latest first. */
export const PLACES: Place[] = ['home', ...[...stops].reverse().map((s) => s.id)];

export const lightOf = (place: Place, hour: Hour): Light => (place === 'home' ? HOUR_LIGHT[hour] : lights[place]);

/** Draws a place once, without its sky. `focus` is where its middle goes, from 0 at the left to 1. */
export const drawPlace = (c: CanvasRenderingContext2D, place: Place, hour: Hour, w: number, h: number, focus: number) => {
  const light = lightOf(place, hour);
  const wide = w > 760;
  const home = place === 'home';
  const s = clamp(Math.min(h / 900, w / (home ? 1100 : 900)), 0.5, 1.4) * (home || !wide ? 1 : 0.9);
  const base = Math.round(h * (wide ? 0.8 : 0.74));
  const span = w / s;
  const [middle, bags] = home ? [span * focus, 16] : FRAME[place];
  const camera = middle - span * focus;
  const [sunX, sunY] = home ? HOUR_SUN[hour] : [clamp(focus + 0.16, 0, 0.9), place === 'sunnyvale' ? 0.7 : 0.28];
  drawSky(c, light, {
    width: w, height: h, base, scale: s, camera: camera + (home ? 640 : 1200), time: 0, bare: true,
    peaks: home ? 0.92 : place === 'idaho' ? 1 : 0,
    sun: { x: sunX * w, y: sunY * base, low: place === 'sunnyvale' || (home && hour === 'sunset') ? 1 : 0 },
  });
  c.save();
  c.translate(0, base);
  c.scale(s, s);
  c.translate(-camera, 0);
  const [from, to, below] = [camera - 60, camera + span + 60, (h - base) / s + 8];
  box(c, light.ground, from, -6, to - from, below + 6);
  if (home) for (const [x, size] of TREES) at(c, x * span, 0, size, () => (size > 0.75 ? pine(c) : bush(c)));
  else if (place !== 'next') scenes[place](c, 0);
  drawDusk(c, light.night, from, to, below);
  if (place === 'next') scenes.next(c);
  drawRoad(c, from, to, below, light.edge);
  at(c, middle - (home ? 0 : 60), 46, 1.05, () => minibus(c, 0.4, light.night > 0.6 ? 0.9 : 0, bags, 0));
  c.restore();
};

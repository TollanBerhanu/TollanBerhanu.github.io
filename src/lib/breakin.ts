/** The rules of Break in: cut one cable a turn, and every attacker walks one cable towards the water plant. */

export type Kind = 'net' | 'cafe' | 'mail' | 'printer' | 'camera' | 'files' | 'badge' | 'server' | 'laptop' | 'backup' | 'control' | 'plant';

export interface Island {
  kind: Kind;
  name: string;
  /** How far along the way to the plant, and how far across. Both from 0 to 1. */
  u: number;
  v: number;
}
export interface Level {
  name: string;
  islands: Island[];
  cables: [number, number][];
  /** Where each attacker starts. The plant is always the last island. */
  starts: number[];
  /** Whether you get a decoy to lure them with. */
  decoy: boolean;
  /** The fewest turns it can be won in. */
  par: number;
}
export interface Game {
  level: Level;
  cut: boolean[];
  at: number[];
  /** The island the attackers believe is the plant, if any. */
  lure: number | null;
  hasDecoy: boolean;
  turns: number;
}
export type Move = { cut: number } | { lure: number };

export const begin = (level: Level): Game => ({
  level,
  cut: level.cables.map(() => false),
  at: [...level.starts],
  lure: null,
  hasDecoy: level.decoy,
  turns: 0,
});

const goalOf = (level: Level) => level.islands.length - 1;

const neighbors = (g: Game, from: number) =>
  g.level.cables.flatMap(([a, b], i) => (g.cut[i] ? [] : a === from ? [b] : b === from ? [a] : []));

/** Cables from every island to a target. Islands that can't reach it stay at Infinity. */
export const distances = (g: Game, target: number) => {
  const d = g.level.islands.map(() => Infinity);
  d[target] = 0;
  for (const queue = [target]; queue.length; ) {
    const here = queue.shift()!;
    for (const n of neighbors(g, here)) {
      // Nobody walks through the plant to get somewhere else.
      if (d[n] < Infinity) continue;
      d[n] = d[here] + 1;
      if (n !== goalOf(g.level)) queue.push(n);
    }
  }
  return d;
};

/** Where an attacker wants to go, step by step. Empty when it's stuck. */
export const planFor = (g: Game, attacker: number): number[] => {
  const goal = goalOf(g.level);
  let target = goal;
  let d = distances(g, target);
  if (g.lure !== null) {
    const toLure = distances(g, g.lure);
    if (toLure[g.at[attacker]] < Infinity) {
      target = g.lure;
      d = toLure;
    }
  }
  const path: number[] = [];
  let here = g.at[attacker];
  if (d[here] === Infinity) return path;
  while (here !== target) {
    // Of the shortest ways, it takes the one that leaves it the most choices.
    const ways = neighbors(g, here).filter((n) => d[n] === d[here] - 1);
    const choices = (n: number) => neighbors(g, n).filter((m) => d[m] <= d[n]).length;
    here = ways.sort((a, b) => choices(b) - choices(a) || a - b)[0];
    path.push(here);
  }
  return path;
};

/** True once no attacker can reach the plant. */
export const isWon = (g: Game) => {
  const d = distances(g, goalOf(g.level));
  return g.at.every((here) => d[here] === Infinity);
};
export const isLost = (g: Game) => g.at.includes(goalOf(g.level));

/** Your half of a turn. */
export const play = (g: Game, move: Move): Game => ({
  ...g,
  turns: g.turns + 1,
  cut: 'cut' in move ? g.cut.map((c, i) => c || i === move.cut) : g.cut,
  lure: 'lure' in move ? move.lure : g.lure,
  hasDecoy: g.hasDecoy && 'cut' in move,
});

/** The attackers' half. They move one after the other. */
export const reply = (g: Game): Game => {
  let next = { ...g, at: [...g.at] };
  for (let i = 0; i < g.at.length; i++) {
    const step = planFor(next, i)[0];
    if (step === undefined) continue;
    next = { ...next, at: next.at.map((p, k) => (k === i ? step : p)) };
    if (isLost(next)) return next;
  }
  if (next.lure !== null && next.at.includes(next.lure)) next.lure = null;
  return next;
};

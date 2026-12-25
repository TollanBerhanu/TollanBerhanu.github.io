import type { Island, Kind, Level } from '@/lib/breakin';

/** The levels of Break in. Winning one opens the project with the same number in profile.ts. */

const names: Record<Kind, string> = {
  net: 'Internet', cafe: 'Café', mail: 'Mail', printer: 'Printer', camera: 'Camera', files: 'Files',
  badge: 'Front gate', server: 'Server', laptop: 'Laptop', backup: 'Backups', control: 'Control', plant: 'Water plant',
};
const islands = (...list: [Kind, number, number][]): Island[] => list.map(([kind, u, v]) => ({ kind, name: names[kind], u, v }));

export const levels: Level[] = [
  {
    name: 'A small office', starts: [0], decoy: false, par: 2,
    islands: islands(['net', 0, 0.5], ['cafe', 0.33, 0.22], ['mail', 0.31, 0.8], ['printer', 0.67, 0.22], ['control', 0.68, 0.8], ['plant', 1, 0.5]),
    cables: [[2, 4], [3, 5], [0, 2], [0, 1], [3, 4], [1, 2], [4, 5], [1, 3]],
  },
  {
    name: 'More ways in', starts: [0], decoy: false, par: 3,
    islands: islands(['net', 0, 0.5], ['cafe', 0.25, 0.26], ['mail', 0.24, 0.78], ['camera', 0.48, 0.12], ['server', 0.48, 0.52], ['printer', 0.5, 0.88], ['files', 0.75, 0.12], ['control', 0.74, 0.5], ['backup', 0.73, 0.88], ['plant', 1, 0.5]),
    cables: [[3, 4], [4, 6], [5, 8], [6, 9], [7, 9], [1, 3], [4, 7], [1, 2], [1, 5], [2, 5], [1, 4], [8, 9], [7, 8], [0, 2], [0, 1]],
  },
  {
    name: 'Two of them', starts: [0, 1], decoy: false, par: 3,
    islands: islands(['net', 0, 0.23], ['net', 0, 0.77], ['cafe', 0.23, 0.1], ['mail', 0.25, 0.5], ['laptop', 0.26, 0.9], ['camera', 0.5, 0.12], ['server', 0.5, 0.5], ['printer', 0.51, 0.88], ['files', 0.77, 0.12], ['control', 0.74, 0.5], ['backup', 0.78, 0.9], ['plant', 1, 0.5]),
    cables: [[5, 9], [4, 7], [6, 9], [2, 5], [2, 6], [4, 6], [2, 3], [10, 11], [1, 3], [1, 4], [9, 10], [0, 3], [8, 11], [7, 9], [9, 11], [8, 9], [0, 2]],
  },
  {
    name: 'The decoy', starts: [0, 1], decoy: true, par: 3,
    islands: islands(['net', 0, 0.22], ['net', 0, 0.78], ['cafe', 0.26, 0.12], ['mail', 0.25, 0.5], ['laptop', 0.27, 0.9], ['camera', 0.49, 0.08], ['server', 0.5, 0.37], ['printer', 0.49, 0.65], ['badge', 0.52, 0.93], ['files', 0.74, 0.12], ['control', 0.76, 0.5], ['backup', 0.77, 0.88], ['plant', 1, 0.5]),
    cables: [[6, 9], [7, 8], [9, 12], [0, 2], [3, 7], [10, 12], [0, 3], [4, 7], [6, 10], [2, 5], [1, 3], [9, 10], [1, 4], [7, 11], [11, 12], [7, 10], [8, 11], [5, 6], [3, 5]],
  },
  {
    name: 'The whole coast', starts: [0, 1], decoy: true, par: 3,
    islands: islands(['net', 0, 0.23], ['net', 0, 0.78], ['cafe', 0.27, 0.1], ['mail', 0.23, 0.5], ['laptop', 0.26, 0.88], ['camera', 0.51, 0.08], ['server', 0.5, 0.36], ['printer', 0.51, 0.65], ['badge', 0.51, 0.93], ['files', 0.74, 0.14], ['control', 0.74, 0.52], ['backup', 0.76, 0.88], ['plant', 1, 0.5]),
    cables: [[4, 8], [2, 3], [10, 11], [5, 10], [11, 12], [2, 6], [5, 9], [6, 10], [3, 4], [7, 11], [6, 7], [1, 4], [4, 6], [1, 3], [9, 12], [0, 2], [8, 11], [10, 12], [0, 3]],
  },
];

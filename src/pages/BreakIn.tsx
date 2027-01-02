import { useCallback, useEffect, useRef, useState } from 'react';
import LinkRow from '@/components/LinkRow';
import { email, links, projects } from '@/content/profile';
import { levels } from '@/content/breakIn';
import { Archipelago, type Spot } from '@/lib/archipelago';
import { begin, isLost, isWon, planFor, play, reply, type Game, type Move } from '@/lib/breakin';
import { ProjectArt } from './home-art';
import './breakin.css';

const RobotFace = ({ sad }: { sad: boolean }) => (
  <svg className="face" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M32 14V6" stroke="#a3302a" strokeWidth="4" /><circle cx="32" cy="6" r="5" fill="#ff8d7a" />
    <rect x="6" y="13" width="52" height="42" rx="12" fill="#e8503f" /><rect x="13" y="24" width="38" height="20" rx="10" fill="#10152e" />
    {sad ? <path d="M20 36l8-4M44 36l-8-4" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" /> : <><circle cx="24" cy="34" r="4.5" fill="#fff" /><circle cx="40" cy="34" r="4.5" fill="#fff" /></>}
  </svg>
);

const cableBetween = (g: Game, a: number, b: number) => g.level.cables.findIndex((c, i) => !g.cut[i] && c.includes(a) && c.includes(b));

/** What the attackers are thinking. They really do plan like this, in lib/breakin.ts. */
const thought = (g: Game) => {
  const plans = g.at.map((_, i) => planFor(g, i));
  const i = plans.reduce((best, p, k) => (p.length && (!plans[best].length || p.length < plans[best].length) ? k : best), 0);
  const plan = plans[i];
  if (!plan.length) return 'No route left. I didn’t plan for this.';
  const name = (n: number) => (n === g.level.islands.length - 1 ? 'the water plant' : g.level.islands[n].name);
  if (g.lure !== null && plan[plan.length - 1] === g.lure) return `The plant is at ${name(g.lure)} now? Convenient. Going there.`;
  if (plan.length === 1) return 'One cable to the water plant. Almost there.';
  const rest = plan.length - 1;
  return `Next stop: ${name(plan[0])}. Then ${rest} more ${rest === 1 ? 'cable' : 'cables'} to the water plant.`;
};

const BreakIn = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sea = useRef<Archipelago>();
  const panel = useRef<HTMLDivElement>(null);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [number, setNumber] = useState(0);
  const [game, setGame] = useState<Game>(() => begin(levels[0]));
  const [past, setPast] = useState<Game[]>([]);
  const [busy, setBusy] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [won, setWon] = useState<number[]>([]);
  const [end, setEnd] = useState<'won' | 'lost' | null>(null);
  const [spots, setSpots] = useState<{ islands: Spot[]; cables: Spot[] }>({ islands: [], cables: [] });
  const level = levels[number];
  const current = useRef({ game, turn: 0 });
  current.current.game = game;

  /** Shows a position with nothing in motion. */
  const show = useCallback((g: Game) => {
    current.current.turn++;
    setGame(g);
    setEnd(null);
    setBusy(false);
    setPlacing(false);
    sea.current?.set(g.level, g.cut, g.at, g.lure);
    sea.current?.hint(g.at.map((here, i) => {
      const step = planFor(g, i)[0];
      return step === undefined ? undefined : cableBetween(g, here, step);
    }));
  }, []);

  const start = useCallback((n: number) => {
    setNumber(n);
    setPast([]);
    show(begin(levels[n]));
  }, [show]);

  useEffect(() => {
    const a = new Archipelago(canvas.current!, still, () => {
      const { cables } = current.current.game.level;
      setSpots({ islands: [...a.spots], cables: cables.map((_, i) => a.middle(i)) });
    });
    sea.current = a;
    show(current.current.game);
    return () => a.destroy();
  }, [still, show]);

  useEffect(() => {
    if (end) panel.current?.focus({ preventScroll: true });
  }, [end]);

  const turn = async (move: Move) => {
    if (busy || end) return;
    const a = sea.current!;
    const id = ++current.current.turn;
    const live = () => current.current.turn === id;
    const pause = (ms: number) => new Promise((done) => setTimeout(done, still ? 0 : ms));
    setBusy(true);
    setPlacing(false);
    setPast((p) => [...p, game]);
    let g = play(game, move);
    setGame(g);
    a.hint([]);
    a.highlight(null);
    if ('cut' in move) a.snap(move.cut);
    else a.setLure(move.lure);
    await pause(420);
    if (!live()) return;

    if (!isWon(g)) {
      const after = reply(g);
      for (let i = 0; i < g.at.length; i++) {
        if (after.at[i] !== g.at[i]) await a.walk(i, after.at[i]);
        if (!live()) return;
      }
      g = after;
      setGame(g);
      a.setLure(g.lure);
    }
    const result = isLost(g) ? 'lost' : isWon(g) ? 'won' : null;
    if (result) {
      a.finish(result);
      await pause(1000);
      if (!live()) return;
      setEnd(result);
      if (result === 'won') setWon((w) => (w.includes(number) ? w : [...w, number]));
    } else {
      a.hint(g.at.map((here, i) => {
        const step = planFor(g, i)[0];
        return step === undefined ? undefined : cableBetween(g, here, step);
      }));
    }
    setBusy(false);
  };

  const undo = () => {
    const before = past[past.length - 1];
    if (!before) return;
    setPast(past.slice(0, -1));
    show(before);
  };

  const project = projects[number];
  const finished = won.length === levels.length;

  return (
    <div className="breakin">
      <canvas ref={canvas} aria-hidden="true" />
      <main>
        <header>
          <h1>Break in</h1>
          <p>{game.turns === 0 && number === 0
            ? <>A robot is walking the cables to the water plant. <b>Cut one cable each turn</b> and leave it with nowhere to go.</>
            : game.turns === 0 && number === 2 ? 'Two of them now. They move one after the other, and you still get one cut.'
              : game.turns === 0 && number === 3 ? <>You have a <b>cardboard water plant</b>. Put it on any island and they’ll go there first.</>
                : <><b>{level.name}.</b> Cut one cable each turn and trap {level.starts.length > 1 ? 'them both' : 'the robot'}.</>}</p>
        </header>

        <p className="thought" role="status">
          <RobotFace sad={end === 'won' || isWon(game)} />
          <span>{end === 'lost' ? 'I’m in. Thank you for the water.' : thought(game)}</span>
        </p>

        <div className={busy || end ? 'cuts off' : 'cuts'} role="group" aria-label="Cables">
          {!placing && level.cables.map(([a, b], i) => !game.cut[i] && spots.cables[i] && (
            <button
              key={`${number}-${i}`} type="button" disabled={busy || !!end}
              style={{ left: spots.cables[i].x, top: spots.cables[i].y }}
              aria-label={`Cut the cable between ${level.islands[a].name} and ${level.islands[b].name}`}
              onPointerEnter={() => sea.current?.highlight(i)} onPointerLeave={() => sea.current?.highlight(null)}
              onFocus={() => sea.current?.highlight(i)} onBlur={() => sea.current?.highlight(null)}
              onClick={() => turn({ cut: i })}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 8.5 20 19M8.5 15.5 20 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /><circle cx="6" cy="6.5" r="3" fill="none" stroke="currentColor" strokeWidth="2.2" /><circle cx="6" cy="17.5" r="3" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
            </button>
          ))}
          {placing && level.islands.map((island, i) => i < level.islands.length - 1 && !game.at.includes(i) && spots.islands[i] && (
            <button key={`d${i}`} type="button" className="spot" style={{ left: spots.islands[i].x, top: spots.islands[i].y }} aria-label={`Put the decoy on ${island.name}`} onClick={() => turn({ lure: i })} />
          ))}
        </div>

        {end && (
          <div ref={panel} className={`result ${end}`} role="dialog" aria-label={end === 'won' ? 'You stopped it' : 'It got in'} tabIndex={-1}>
            {end === 'won' ? (
              <>
                <h2>{game.turns <= level.par ? 'Perfect. It can’t be done faster.' : 'Trapped!'}</h2>
                <p className="score">{game.turns} {game.turns === 1 ? 'turn' : 'turns'}{game.turns > level.par && `, and ${level.par} is possible`}. The town keeps its water, and you get to see one of my projects.</p>
                <ProjectArt index={number} />
                <h3>{project.name}</h3>
                <p className="detail">{project.detail}</p>
                <p>{project.about}</p>
                <LinkRow links={project.links} />
                {finished && <p className="all"><b>That’s the whole coast defended.</b> I do this for real, too: <a href={`mailto:${email}`}>{email}</a> or my <a href={links.resume}>résumé</a>.</p>}
                <p className="go">
                  {number < levels.length - 1 && <button type="button" onClick={() => start(number + 1)}>Next level</button>}
                  <button type="button" className={number < levels.length - 1 ? 'quiet' : ''} onClick={() => start(number)}>Play again</button>
                </p>
              </>
            ) : (
              <>
                <h2>It reached the water plant</h2>
                <p>The lights are out and the robot is dancing. Try cutting further ahead of it, close to the plant.</p>
                <p className="go">
                  <button type="button" onClick={undo}>Take that back</button>
                  <button type="button" className="quiet" onClick={() => start(number)}>Start over</button>
                </p>
              </>
            )}
          </div>
        )}
      </main>

      <div className="tools">
        <nav aria-label="Levels">
          {levels.map((l, i) => (
            <button key={l.name} type="button" aria-label={`Level ${i + 1}, ${l.name}${won.includes(i) ? ', won' : ''}`} aria-current={i === number ? 'step' : undefined} className={won.includes(i) ? 'won' : ''} onClick={() => start(i)}>{i + 1}</button>
          ))}
        </nav>
        {level.decoy && <button type="button" aria-pressed={placing} disabled={!game.hasDecoy || busy || !!end} onClick={() => setPlacing(!placing)}>{placing ? 'Pick an island' : game.hasDecoy ? 'Decoy' : 'Decoy used'}</button>}
        <button type="button" disabled={!past.length || busy} onClick={undo}>Undo</button>
        <button type="button" disabled={!game.turns} onClick={() => start(number)}>Start over</button>
      </div>
    </div>
  );
};

export default BreakIn;

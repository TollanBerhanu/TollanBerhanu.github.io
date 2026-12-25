import { useEffect, useRef, useState } from 'react';
import { links, email } from '@/content/profile';
import { pickups, roadEnd, stops } from '@/content/roadTrip';
import { Road, type Key, type RoadState } from '@/lib/road';
import './roadtrip.css';

const KEYS: Record<string, Key> = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'hop', w: 'hop' };

/** Minutes and seconds, with tenths. */
const clock = (t: number) => `${Math.floor(t / 60)}:${(Math.floor((t % 60) * 10) / 10).toFixed(1).padStart(4, '0')}`;

const Arrow = ({ turn }: { turn: number }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" style={{ transform: `rotate(${turn}deg)` }}>
    <path d="M5 13h15M13 5l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const RoadTrip = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const road = useRef<Road>();
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [touch] = useState(() => window.matchMedia('(hover: none)').matches);
  const [state, setState] = useState<RoadState>({ x: 400, stop: null, skills: [], blocked: false, coffee: false, buzz: 0, time: 0, best: null, result: null });
  const { stop, skills, blocked, x, coffee, buzz, time, best, result } = state;
  const here = stop === null ? null : stops[stop];
  const next = stops.find((s) => s.x > x);
  const packed = skills.length === pickups.length;

  useEffect(() => {
    const r = new Road(canvas.current!, still, setState);
    road.current = r;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest?.('.flavors')) return;
      const down = e.type === 'keydown';
      const key = KEYS[e.key];
      if (key) {
        e.preventDefault();
        if (!e.repeat) r.press(key, down);
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        if (down && !e.repeat) r.drink();
      } else if (e.key === ' ' && !(e.target as Element).closest?.('button, a')) {
        e.preventDefault();
        if (down && !e.repeat) r.honk();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      r.destroy();
    };
  }, [still]);

  const hold = (key: Key) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      road.current?.press(key, true);
    },
    onPointerUp: () => road.current?.press(key, false),
    onPointerCancel: () => road.current?.press(key, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <div className="trip">
      <canvas ref={canvas} aria-hidden="true" />
      <main>
        <h1 className="sr-only">Tollan Berhanu’s road trip</h1>
        <div className="card" role="status">
          {x < 540 ? (
            <>
              <h2>Hi, I’m Tollan. Hop in.</h2>
              <p>{touch ? 'Hold the arrows to drive through the last eight years. Hop for the high ones.' : 'Drive with the left and right arrow keys, hop with up, and honk with Space. It’s the last eight years, start to finish.'}</p>
              {!still && <p>{best ? `Your best time is ${clock(best)}. Look out for your own ghost.` : 'The clock starts when you do.'}</p>}
            </>
          ) : coffee ? (
            <>
              <h2>Stop for coffee?</h2>
              <p>It grows wild in the forests around Jimma, and a cup makes the minibus faster.</p>
              <p className="go"><button type="button" onClick={(e) => {
                road.current?.drink();
                e.currentTarget.blur();
              }}>{touch ? 'Have a cup' : 'Have a cup, or press down'}</button></p>
            </>
          ) : blocked ? (
            <>
              <h2>There’s a cow on the road</h2>
              <p>{touch ? 'Honk, and it might move.' : 'Press Space to honk, and it might move.'}</p>
            </>
          ) : here ? (
            <div key={here.id}>
              <p className="when">{here.place}{here.id !== 'next' && `, ${here.when}`}</p>
              <h2>{here.title}</h2>
              <p>{here.story}</p>
              {here.links && <p className="go">{here.links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</p>}
              {here.id === 'next' && (
                <>
                  <p className="go"><a href={`mailto:${email}`}>{email}</a><a href={links.resume}>Résumé</a><a href={links.linkedin}>LinkedIn</a></p>
                  {result && time !== null && <p><b>{clock(time)}{result === 'record' ? ', your best time so far.' : `. Your best is still ${clock(best ?? time)}.`}</b></p>}
                  <p>{packed ? 'You picked up every skill on the way. That’s a full roof.' : `You picked up ${skills.length} of ${pickups.length} skills. The rest are still out there.`}</p>
                  <p className="go"><button type="button" onClick={(e) => {
                    road.current?.restart();
                    e.currentTarget.blur();
                  }}>{still ? 'Start again' : 'Drive it again'}</button></p>
                </>
              )}
            </div>
          ) : (
            next && <p className="next">Next stop: <b>{next.short}</b></p>
          )}
        </div>
      </main>

      <div className="dash">
        <p className="bags">
          <span><b>{skills.length}</b> of {pickups.length} skills on the roof</span>
          {!still && time !== null && <span className="clock" aria-hidden="true">{clock(time)}</span>}
          {buzz > 0 && <span className="buzz">Coffee, {buzz}</span>}
        </p>
        <nav aria-label="Stops">
          <i style={{ left: `${(x / roadEnd) * 100}%` }} />
          {stops.map((s, i) => (
            <button key={s.id} type="button" style={{ left: `${(s.x / roadEnd) * 100}%` }} aria-current={stop === i ? 'step' : undefined} onClick={(e) => {
              road.current?.visit(i);
              // So that Space honks again instead of pressing this once more.
              if (e.detail) e.currentTarget.blur();
            }}>
              <span>{s.short}</span>
            </button>
          ))}
        </nav>
        <div className="pedals">
          <button type="button" aria-label="Drive back" {...hold('left')}><Arrow turn={180} /></button>
          <button type="button" aria-label="Drive on" {...hold('right')}><Arrow turn={0} /></button>
          <button type="button" className="horn" onClick={(e) => {
            road.current?.honk();
            if (e.detail) e.currentTarget.blur();
          }}>Honk</button>
          <button type="button" aria-label="Hop" {...hold('hop')}><Arrow turn={-90} /></button>
        </div>
      </div>
    </div>
  );
};

export default RoadTrip;

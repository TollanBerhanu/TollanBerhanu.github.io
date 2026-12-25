import { useEffect, useRef, useState } from 'react';
import { PALETTES, Swarm, type Mode } from '@/lib/swarm';

const MODES: { id: Mode; label: string; name?: string }[] = [
  { id: 'sand', label: 'Sand' },
  { id: 'drift', label: 'Drift' },
  { id: 'hole', label: 'Hole', name: 'Black hole' },
  { id: 'storm', label: 'Storm' },
  { id: 'write', label: 'Write' },
];

const matches = (query: string) => window.matchMedia(query).matches;

/** Whether the résumé fills the whole screen, as it does on phones. */
const covered = () => {
  const sheet = document.querySelector('.sheet')?.getBoundingClientRect();
  return !!sheet && sheet.top <= 0 && sheet.bottom >= window.innerHeight && sheet.right >= document.documentElement.clientWidth;
};

/** The dots behind the page and the bar that controls them. */
const Playground = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLInputElement>(null);
  const writeButton = useRef<HTMLButtonElement>(null);
  const swarm = useRef<Swarm>();

  const [still] = useState(() => matches('(prefers-reduced-motion: reduce)'));
  const [touch] = useState(() => matches('(hover: none)'));
  const [mode, setMode] = useState<Mode>('sand');
  const [palette, setPalette] = useState(0);
  const [paused, setPaused] = useState(false);
  const [poked, setPoked] = useState(false);
  /** True while the résumé fills the middle of the screen. */
  const [reading, setReading] = useState(false);
  const [open, setOpen] = useState(false);
  const small = reading && !open && mode !== 'write';

  useEffect(() => {
    const s = new Swarm(canvas.current!, { still, covered, dock: dock.current!, onPoke: () => setPoked(true) });
    swarm.current = s;
    return () => s.destroy();
  }, [still]);

  useEffect(() => {
    document.body.classList.toggle('writing', mode === 'write');
    if (mode === 'write') word.current?.focus();
    swarm.current?.setMode(mode);
    return () => document.body.classList.remove('writing');
  }, [mode]);

  useEffect(() => {
    const { ground, ink } = PALETTES[palette];
    document.documentElement.style.setProperty('--ground', ground);
    document.documentElement.style.setProperty('--ink', ink);
    swarm.current?.setPalette(PALETTES[palette]);
  }, [palette]);

  useEffect(() => swarm.current?.setPaused(paused), [paused]);

  // While someone reads, the dots dim and the bar folds into one button.
  useEffect(() => {
    const sheet = document.querySelector('.sheet');
    if (!sheet) return;
    const observer = new IntersectionObserver(([entry]) => {
      setReading(entry.isIntersecting);
      setOpen(false);
    }, { rootMargin: '-60% 0px -35% 0px' });
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  useEffect(() => swarm.current?.measure(), [small]);

  useEffect(() => {
    if (open) dock.current?.querySelector('button')?.focus();
  }, [open]);

  const choose = (next: Mode) => {
    setPaused(false);
    setMode(next);
  };

  const stopWriting = () => {
    choose('sand');
    writeButton.current?.focus();
  };

  // The colors belong to this page only.
  useEffect(() => () => {
    document.documentElement.style.removeProperty('--ground');
    document.documentElement.style.removeProperty('--ink');
  }, []);

  return (
    <>
      <canvas ref={canvas} className={small ? 'dots dim' : 'dots'} aria-hidden="true" />

      {!still && !poked && !reading && mode !== 'write' && (
        <p className="hint" aria-hidden="true">{touch ? 'Tap or hold the background' : 'Click or hold the background'}</p>
      )}

      {mode === 'write' && (
        <form
          className="pen"
          onSubmit={(e) => {
            e.preventDefault();
            swarm.current?.burst(window.innerWidth / 2, window.innerHeight * 0.4, 20);
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Escape') return;
            e.preventDefault();
            stopWriting();
          }}
        >
          <label className="sr-only" htmlFor="word">Words for the dots to spell</label>
          <input id="word" ref={word} maxLength={40} autoComplete="off" placeholder="Type anything" onChange={(e) => swarm.current?.setWord(e.target.value)} />
          <button type="button" onClick={stopWriting}>Back</button>
        </form>
      )}

      <div ref={dock} className={reading ? 'dock aside' : 'dock'} data-dock role="group" aria-label="Play with the background">
        {small && !still && <button type="button" aria-label="Play with the background" onClick={() => setOpen(true)}>Play</button>}
        {!small && !still && MODES.map((m) => (
          <button key={m.id} ref={m.id === 'write' ? writeButton : undefined} type="button" aria-pressed={mode === m.id} aria-label={m.name} onClick={() => choose(m.id)}>
            {m.label}
          </button>
        ))}
        {!small && !still && <i />}
        <button type="button" className="icon" aria-label={`Change colors, now ${PALETTES[palette].name.toLowerCase()}`} onClick={() => setPalette((palette + 1) % PALETTES.length)}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
          </svg>
        </button>
        {!small && !still && (
          <button type="button" className="icon" aria-label={paused ? 'Play the dots' : 'Pause the dots'} onClick={() => setPaused(!paused)}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d={paused ? 'M5 3l12 7-12 7z' : 'M5 3h3.5v14H5zM11.5 3H15v14h-3.5z'} fill="currentColor" />
            </svg>
          </button>
        )}
      </div>
    </>
  );
};

export default Playground;

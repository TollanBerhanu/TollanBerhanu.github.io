import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { education, email, intro, jobs, links, projects, skills, type Job, type Project } from '@/content/profile';
import { Torch } from '@/lib/torch';
import { Cat, CatEyes, Chip, Coin, Exam, Medal, Moth, Poster, TorchBody, Window } from './flashlight-art';
import './flashlight.css';

/** What you're told when you find each thing. */
const EGGS = {
  medal: ['The Gold Medal', 'Jimma University gave me this for the highest GPA in my department.'],
  exam: ['A graded exam', 'UniCor marked it. That was my capstone, and it reads handwriting so teachers don’t have to.'],
  coin: ['A lost stablecoin', 'I wrote the contracts for one on Cardano. This one is worth exactly one of itself.'],
  chip: ['An Arduino, humming', 'I once listened to the signals one gives off while it does RSA, to see how much of the key leaks.'],
  moth: ['The moth', 'It has been following your light this whole time. It’s not on the résumé.'],
  cat: ['The cat', 'It was watching you, too. It would like the lights off again.'],
  ink: ['Invisible ink', 'You read the wall in ultraviolet. Most people walk right past it.'],
} as const;
type Egg = keyof typeof EGGS;
const TOTAL = Object.keys(EGGS).length;

const Paper = ({ tilt, className = '', children }: { tilt: number; className?: string; children: ReactNode }) => (
  <article className={`paper ${className}`} style={{ '--tilt': `${tilt}deg` } as CSSProperties}>{children}</article>
);

const JobPaper = ({ job, tilt }: { job: Job; tilt: number }) => (
  <Paper tilt={tilt}>
    <h3>{job.company}</h3>
    <p className="detail">{job.role}, {job.when}, {job.where}</p>
    <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
  </Paper>
);

const ProjectPaper = ({ p, tilt }: { p: Project; tilt: number }) => (
  <Paper tilt={tilt}>
    <h3>{p.href ? <a href={p.href}>{p.title}</a> : p.title}</h3>
    <p className="detail">{p.detail}</p>
    <p>{p.about}</p>
  </Paper>
);

const Flashlight = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const body = useRef<SVGSVGElement>(null);
  const moth = useRef<HTMLButtonElement>(null);
  const torch = useRef<Torch>();
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [touch] = useState(() => window.matchMedia('(hover: none)').matches);
  const [found, setFound] = useState<Egg[]>([]);
  const [latest, setLatest] = useState<Egg>();
  const [lights, setLights] = useState(false);
  const [uv, setUv] = useState(false);
  const all = found.length === TOTAL;

  useEffect(() => {
    const light = { x: innerWidth / 2, y: innerHeight * 0.4, r: 200 };
    const t = new Torch(canvas.current!, body.current!, still, (x, y, r) => Object.assign(light, { x, y, r }));
    torch.current = t;

    // The moth circles the edge of the light, a little late.
    let frame = 0;
    let mx = innerWidth + 60;
    let my = innerHeight * 0.3;
    const fly = (now: number) => {
      const s = now / 1000;
      const spin = s * 1.1;
      const wobble = Math.sin(s * 5.3) * 16 + Math.sin(s * 2.1) * 20;
      const x = light.x + Math.cos(spin) * (light.r * 0.66 + wobble);
      const y = light.y + Math.sin(spin * 1.3) * (light.r * 0.5 + wobble);
      mx += (x - mx) * 0.022;
      my += (y - my) * 0.022;
      const lean = Math.max(-35, Math.min(35, (x - mx) * 0.3));
      if (moth.current) moth.current.style.transform = `translate(${mx - 24}px, ${my - 24}px) rotate(${lean}deg)`;
      frame = requestAnimationFrame(fly);
    };
    if (still) {
      if (moth.current) moth.current.style.transform = `translate(${innerWidth * 0.7}px, ${innerHeight * 0.3}px)`;
    } else frame = requestAnimationFrame(fly);

    return () => {
      t.destroy();
      cancelAnimationFrame(frame);
    };
  }, [still]);

  useEffect(() => {
    if (!torch.current) return;
    torch.current.dark = lights ? 0 : 1;
    torch.current.uv = uv && !lights;
    torch.current.wake();
  }, [lights, uv]);

  const flipUv = useCallback(() => {
    setLights(false);
    setUv((on) => !on);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.key.toLowerCase() === 'u') flipUv();
      if (e.key.toLowerCase() === 'l') setLights((on) => !on);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipUv]);

  const find = (egg: Egg) => {
    setLatest(egg);
    if (found.includes(egg)) return;
    setFound([...found, egg]);
    if (found.length + 1 === TOTAL) setLights(true);
  };

  const egg = (id: Egg, label: string, art: ReactNode) => (
    <button type="button" className={`egg ${id}`} aria-label={label} onClick={() => find(id)}>{art}</button>
  );

  return (
    <div className={`room${lights ? '' : ' dark'}${uv && !lights ? ' uv' : ''}${all ? ' won' : ''}`}>
      <main>
        <div className="bulbs" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} />)}</div>

        <section className="start">
          <h1>Tollan Berhanu</h1>
          <Paper tilt={-0.8} className="intro">
            <p>{intro}</p>
            <p className="links">
              <a href={links.resume}>Résumé</a>
              <a href={links.github}>GitHub</a>
              <a href={links.linkedin}>LinkedIn</a>
            </p>
          </Paper>
          <div className="window"><Window /></div>
          <button type="button" className="switch" aria-pressed={lights} aria-label="Room lights" onClick={() => setLights(!lights)}><i /></button>
        </section>

        <section className="wall">
          <h2>Experience</h2>
          <div className="pair"><JobPaper job={jobs[0]} tilt={0.7} /><p className="ink a">Over 2,000 engineers use the platform behind this one.</p></div>
          <div className="pair flip"><JobPaper job={jobs[1]} tilt={-0.9} />{egg('chip', 'A small circuit board', <Chip />)}</div>
          <div className="pair"><JobPaper job={jobs[2]} tilt={-0.5} />
            <button type="button" className="ink b" tabIndex={uv ? 0 : -1} aria-hidden={!uv} onClick={() => uv && find('ink')}>You found the invisible ink.<br />Now touch it.</button>
          </div>
          <div className="pair flip"><JobPaper job={jobs[3]} tilt={0.8} />{egg('coin', 'Something shiny', <Coin />)}</div>
          <div className="pair"><JobPaper job={jobs[4]} tilt={-0.6} />
            <Link to="/road-trip" className="poster" aria-label="A poster for the road trip flavor"><Poster /></Link>
          </div>
        </section>

        <section className="wall">
          <h2>Projects and publications</h2>
          <div className="board">{projects.map((p, i) => <ProjectPaper key={p.title} p={p} tilt={[-1.1, 0.8, 0.5, -0.7, 1][i % 5]} />)}</div>
        </section>

        <section className="wall">
          <h2>Education</h2>
          <div className="board two">
            {education.map((p, i) => <ProjectPaper key={p.title} p={p} tilt={i ? 0.8 : -0.7} />)}
            {egg('medal', 'Something hanging on a nail', <Medal />)}
            {egg('exam', 'A crumpled sheet of paper', <Exam />)}
          </div>
        </section>

        <section className="wall last">
          <h2>Skills</h2>
          <Paper tilt={-0.4}>{skills.map(([group, list]) => <p key={group}><b>{group}:</b> {list}</p>)}</Paper>
          <p className="paint"><a href={`mailto:${email}`}>{email}</a></p>
          <p className="ink c">Psst. The road trip poster is a door.</p>
          {egg('cat', 'Two eyes in the dark', <><Cat /><CatEyes /></>)}
        </section>
        <div className="floor" />
      </main>

      <canvas ref={canvas} className="night" aria-hidden="true" />
      {/* Things you can see in the dark. */}
      <button ref={moth} type="button" className="moth" aria-label="A moth" onClick={() => find('moth')}><Moth /></button>
      <TorchBody ref={body} />

      <div className="kit">
        <div className="note" role="status">
          {latest && (
            <p key={latest}>
              <b>{EGGS[latest][0]}.</b> {EGGS[latest][1]}
              {all && <><br /><b>That’s all seven.</b> The lights are yours.</>}
            </p>
          )}
          {!latest && <p>{touch ? 'Drag to move the light. Tap anything odd.' : 'Look around. Click anything odd.'}</p>}
        </div>
        <div className="bar">
          <span aria-label={`${found.length} of ${TOTAL} found`}>{found.length} of {TOTAL} found</span>
          <button type="button" aria-pressed={uv && !lights} onClick={flipUv}>UV light</button>
          <button type="button" aria-pressed={lights} onClick={() => setLights(!lights)}>{lights ? 'Lights off' : 'Lights on'}</button>
        </div>
      </div>
    </div>
  );
};

export default Flashlight;

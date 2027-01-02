import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import LinkRow from '@/components/LinkRow';
import { education, email, intro, jobs, links, projects, skills, type Job, type Project } from '@/content/profile';
import { Torch } from '@/lib/torch';
import { Cat, CatEyes, Chip, Coin, Duck, Exam, Ghost, Medal, Moth, Mouse, Paw, Portrait, Poster, Sleeper, Spider, TorchBody, Window } from './flashlight-art';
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
  duck: ['The rubber duck', 'Explain your bug to it, out loud. It works more often than it should.'],
  spider: ['The spider', 'The only real web developer in this room.'],
  portrait: ['Her Grace, the cow', 'Painted after the road trip. She has not forgiven the horn.'],
  mouse: ['The mouse', 'You were quicker. It would rather you didn’t tell the cat.'],
  robot: ['The robot', 'Shh. It breaks into water plants by day.'],
  ghost: ['The ghost', 'It hides from your flashlight, but ultraviolet makes it freeze. It’s more scared of you.'],
} as const;
type Egg = keyof typeof EGGS;
const TOTAL = Object.keys(EGGS).length;
/** Where the cat has been, as [left in percent, top in pixels, turn]. */
const TRACKS = Array.from({ length: 13 }, (_, i) => [58 + Math.sin(i * 0.8) * 13 + (i % 2) * 2.5, 40 + i * 62, 168 + Math.cos(i * 0.8) * 26]);

const Paper = ({ tilt, className = '', children }: { tilt: number; className?: string; children: ReactNode }) => (
  <article className={`paper ${className}`} style={{ '--tilt': `${tilt}deg` } as CSSProperties}>{children}</article>
);

const JobPaper = ({ job, tilt }: { job: Job; tilt: number }) => (
  <Paper tilt={tilt}>
    <h3>{job.company}</h3>
    <p className="detail">{job.role}, {job.when}, {job.where}</p>
    <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
    <LinkRow links={job.links} />
  </Paper>
);

const ProjectPaper = ({ p, tilt, href }: { p: Project; tilt: number; href?: string }) => (
  <Paper tilt={tilt}>
    <h3>{href ? <a href={href}>{p.title}</a> : p.title}</h3>
    <p className="detail">{p.detail}</p>
    <p>{p.about}</p>
    <LinkRow links={p.links} />
  </Paper>
);

const Flashlight = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const body = useRef<SVGSVGElement>(null);
  const moth = useRef<HTMLButtonElement>(null);
  const ghost = useRef<HTMLButtonElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const mood = useRef({ lights: false, uv: false });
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
    /** Some things notice when the light is on them. */
    const notice = () => {
      room.current?.querySelectorAll<HTMLElement>('[data-shy]').forEach((e) => {
        const box = e.getBoundingClientRect();
        if (box.bottom < -200 || box.top > innerHeight + 200) return;
        const dx = light.x - (box.left + box.width / 2);
        const dy = light.y - (box.top + box.height / 2);
        const d = Math.hypot(dx, dy);
        e.classList.toggle('lit', mood.current.lights || d < light.r * 0.8 + 40);
        e.style.setProperty('--ex', `${((dx / (d + 60)) * 5).toFixed(1)}px`);
        e.style.setProperty('--ey', `${((dy / (d + 60)) * 5).toFixed(1)}px`);
      });
    };
    const t = new Torch(canvas.current!, body.current!, still, (x, y, r) => {
      Object.assign(light, { x, y, r });
      if (still) notice();
    });
    torch.current = t;

    // The moth circles the edge of the light, a little late.
    let frame = 0;
    let mx = innerWidth + 60;
    let my = innerHeight * 0.3;
    let gx = innerWidth * 0.8;
    let gy = innerHeight * 0.7;
    let seen = 0;
    let count = 0;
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
      if (++count % 5 === 0) notice();

      // The ghost keeps to the far side of the room. Ultraviolet stops it where it is.
      const { uv: violet, lights: bright } = mood.current;
      const away = Math.hypot(light.x - gx, light.y - gy);
      if (!violet) {
        const toX = light.x < innerWidth / 2 ? innerWidth * 0.84 : innerWidth * 0.14;
        const toY = innerHeight * (0.45 + Math.sin(s * 0.37) * 0.25);
        gx += (toX - gx) * 0.009;
        gy += (toY - gy) * 0.012;
      }
      const wanted = bright ? 0 : violet ? 0.95 : Math.max(0, Math.min(0.5, (away - light.r * 1.15) / 260));
      seen += (wanted - seen) * (wanted < seen ? 0.2 : 0.03);
      if (ghost.current) {
        ghost.current.style.transform = `translate(${gx - 45}px, ${gy - 56 + Math.sin(s * 1.9) * (violet ? 2 : 9)}px) rotate(${Math.sin(s * 1.3) * 5}deg)`;
        ghost.current.style.opacity = seen.toFixed(3);
      }
      frame = requestAnimationFrame(fly);
    };
    if (still) {
      notice();
      if (ghost.current) ghost.current.style.transform = `translate(${innerWidth * 0.76}px, ${innerHeight * 0.6}px)`;
      if (moth.current) moth.current.style.transform = `translate(${innerWidth * 0.7}px, ${innerHeight * 0.3}px)`;
    } else frame = requestAnimationFrame(fly);

    return () => {
      t.destroy();
      cancelAnimationFrame(frame);
    };
  }, [still]);

  useEffect(() => {
    mood.current = { lights, uv: uv && !lights };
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

  const egg = (id: Egg, label: string, art: ReactNode, shy = false) => (
    <button type="button" data-shy={shy || undefined} className={`egg ${id}${found.includes(id) ? ' found' : ''}`} aria-label={label} onClick={() => find(id)}>{art}</button>
  );

  return (
    <div ref={room} className={`room${lights ? '' : ' dark'}${uv && !lights ? ' uv' : ''}${all ? ' won' : ''}`}>
      <main>
        {/* First, so that everyone stands in front of it. */}
        <div className="floor" />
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
          <div className="pair"><JobPaper job={jobs[0]} tilt={0.7} /><p className="ink a">Over 2,000 engineers use the platform behind this one.</p>{egg('duck', 'A rubber duck on a shelf', <><Duck /><i /></>)}</div>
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
          {egg('spider', 'A thread hanging from the ceiling', <><i /><Spider /></>, true)}
          <h2>Projects and publications</h2>
          <div className="board">{projects.map((p, i) => <ProjectPaper key={p.title} p={p} href={p.links?.[0][1]} tilt={[-1.1, 0.8, 0.5, -0.7, 1][i % 5]} />)}</div>
        </section>

        <section className="wall">
          <div className="tracks" aria-hidden="true">{TRACKS.map(([left, top, turn], i) => <i key={i} style={{ left: `${left}%`, top, transform: `rotate(${turn}deg)` }}><Paw /></i>)}</div>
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
          {egg('portrait', 'A painting in a gold frame', <Portrait />, true)}
          {egg('cat', 'Two eyes in the dark', <><Cat /><CatEyes /></>)}
          {egg('robot', 'Someone asleep under a blanket', <><Sleeper /><b aria-hidden="true"><i>z</i><i>z</i><i>z</i></b></>)}
          <div className="hole" aria-hidden="true" />
          {egg('mouse', 'Something small by the wall', <Mouse />, true)}
        </section>
      </main>

      <canvas ref={canvas} className="night" aria-hidden="true" />
      {/* Things you can see in the dark. */}
      <button ref={moth} type="button" className="moth" aria-label="A moth" onClick={() => find('moth')}><Moth /></button>
      <button ref={ghost} type="button" className="ghost" aria-label="Something pale" tabIndex={uv ? 0 : -1} aria-hidden={!uv} onClick={() => uv && find('ghost')}><Ghost /></button>
      <TorchBody ref={body} />

      <div className="kit">
        <div className="note" role="status">
          {latest && (
            <p key={latest}>
              <b>{EGGS[latest][0]}.</b> {EGGS[latest][1]}
              {latest === 'robot' && <> <Link to="/break-in">Go and stop it</Link></>}
              {all && <> <b>That’s all thirteen.</b> The room is yours, and everyone’s dancing.</>}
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

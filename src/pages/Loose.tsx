import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import LinkRow from '@/components/LinkRow';
import { education, email, intro, jobs, links, projects, skills, type LinkTo } from '@/content/profile';
import type { Stop } from '@/content/roadTrip';
import { Loose as Physics, type Pull } from '@/lib/loose';
import { arrange, type Arrangement } from '@/lib/loose-layout';
import { Postcard } from '@/lib/postcard';
import { minibus } from '@/lib/scenery';
import { ProjectArt } from './home-art';
import './loose.css';

const PULLS: Record<Pull, { label: string; next: Pull }> = {
  down: { label: 'Gravity: down', next: 'none' },
  none: { label: 'Gravity: off', next: 'up' },
  up: { label: 'Gravity: up', next: 'down' },
};

interface Reading { title: string; detail: string; text: string[]; links?: LinkTo[] }

const Photo = ({ id }: { id: Stop['id'] }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const card = new Postcard(canvas.current!, true, id);
    return () => card.destroy();
  }, [id]);
  return <canvas ref={canvas} aria-hidden="true" />;
};

const Minibus = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current!.getContext('2d')!;
    c.scale(2, 2);
    c.translate(110, 134);
    minibus(c, 0, 0, 16, 0);
  }, []);
  return <canvas ref={canvas} width="440" height="280" aria-hidden="true" />;
};

const photos: { id: Stop['id']; reading: Reading }[] = [
  ...jobs.map((job) => ({ id: job.scene, reading: { title: job.company, detail: `${job.role}, ${job.when}, ${job.where}`, text: job.points.length > 1 ? job.points : [job.story], links: job.links } })),
  { id: 'jimma' as const, reading: { title: education[1].title, detail: education[1].detail, text: [education[1].about, `After that: ${education[0].detail} at the ${education[0].title}. ${education[0].about}`], links: education[1].links } },
];
const bags = skills.flatMap(([, list]) => list.split(', '));

const sizes = ({ name, slip, bag, label }: Arrangement) => ({ '--name': `${name}px`, '--slip': `${slip}px`, '--bag-text': `${bag}px`, '--label': `${label}px` }) as CSSProperties;
const NAME = ['Tollan', 'Berhanu'];
const pills: [string, string][] = [['Résumé', links.resume], ['GitHub', links.github], ['LinkedIn', links.linkedin], ['Email', `mailto:${email}`]];
const contents = { words: NAME, intro, pills: pills.map(([label]) => label), photos: photos.length, frames: projects.length, bags };

/** The homepage, if nobody had glued it down. */
const Loose = () => {
  const root = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const world = useRef<Physics>();
  const paper = useRef<HTMLDialogElement>(null);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [pull, setPull] = useState<Pull>('down');
  const [fallen, setFallen] = useState(false);
  const [reading, setReading] = useState<Reading>();
  const [plan, setPlan] = useState<Arrangement>();

  // Everything is measured, so that each thing gets a body of exactly its size.
  useEffect(() => {
    let gone = false;
    const pen = document.createElement('canvas').getContext('2d')!;
    const measure = (text: string, font: string) => {
      pen.font = font;
      return pen.measureText(text).width;
    };
    const set = () => !gone && setPlan(arrange(window.innerWidth, dock.current!.getBoundingClientRect().top - 10, contents, measure));
    Promise.all([document.fonts?.load('700 100px Unbounded'), document.fonts?.load('700 100px "Public Sans"')]).then(set, set);
    window.addEventListener('resize', set);
    return () => {
      gone = true;
      window.removeEventListener('resize', set);
    };
  }, []);

  const ready = !!plan;
  useLayoutEffect(() => world.current?.reset(), [plan]);
  useEffect(() => {
    if (still || !ready) return;
    const physics = new Physics(root.current!, () => dock.current!.getBoundingClientRect().top - 10, () => setFallen(true));
    world.current = physics;
    const timer = window.setTimeout(() => physics.letGo(), 1500);
    const onKey = (e: KeyboardEvent) => {
      const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!way || paper.current?.open) return;
      e.preventDefault();
      if (!e.repeat || e.type === 'keyup') world.current?.steer(e.type === 'keydown' ? way : 0);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      physics.destroy();
      world.current = undefined;
    };
  }, [still, ready]);

  const read = (r: Reading) => {
    setReading(r);
    paper.current?.showModal?.();
  };
  const poke = (e: MouseEvent<HTMLElement>) => world.current?.poke(e.currentTarget);

  const toggle = () => {
    if (fallen) {
      world.current?.putBack();
      setFallen(false);
    } else world.current?.letGo(0.35);
  };
  const turnGravity = () => {
    const { next } = PULLS[pull];
    setPull(next);
    world.current?.setPull(next);
  };

  /** Where the plan puts one thing. Anything left out of it isn't shown. */
  const spot = (key: string): CSSProperties => {
    const box = plan?.boxes[key];
    return box ? { left: box.x, top: box.y, width: box.w, height: box.h } : { display: 'none' };
  };

  return (
    <div className="loose">
      <main ref={root} style={plan ? sizes(plan) : { visibility: 'hidden' }}>
        <i data-loose="ball" className="sun" style={spot('sun')} aria-hidden="true" onClick={poke} />
        {[0, 1, 2].map((i) => <i key={i} data-loose="cloud" className="cloud" style={spot(`cloud${i}`)} aria-hidden="true" onClick={poke}><b /></i>)}

        <h1 aria-label="Tollan Berhanu">
          {NAME.flatMap((word, row) => [...word].map((letter, i) => <span key={`${row}${i}`} data-loose="" aria-hidden="true" className="letter" style={spot(`letter${row}-${i}`)} onClick={poke}>{letter}</span>))}
        </h1>
        <p data-loose="" className="slip" style={spot('slip')}>{intro}</p>
        {pills.map(([label, href], i) => <a key={label} data-loose="" className="pill" style={spot(`pill${i}`)} href={href}>{label}</a>)}

        {photos.map(({ id, reading: r }, i) => (
          <button key={id} type="button" data-loose="" className="photo" style={spot(`photo${i}`)} onClick={() => read(r)}><Photo id={id} /><span>{r.title}</span></button>
        ))}
        {projects.map((p, i) => (
          <button key={p.title} type="button" data-loose="" className="photo" style={spot(`frame${i}`)} onClick={() => read({ title: p.name ?? p.title, detail: p.detail, text: [p.about], links: p.links })}><ProjectArt index={i} /><span>{p.name}</span></button>
        ))}
        <i data-loose="bus" className="van" style={spot('van')} aria-hidden="true" onClick={poke}><Minibus /></i>
        {bags.map((bag, i) => <span key={bag} data-loose="" className="bag" style={spot(`bag${i}`)} onClick={poke}>{bag}</span>)}
      </main>

      <div ref={dock} className="bench">
        <p>{still ? 'Pick a picture to read about it.' : fallen ? 'Throw things. Click a picture to read about it.' : 'Hm. Is this thing glued down?'}</p>
        {!still && (
          <div>
            <button type="button" onClick={toggle}>{fallen ? 'Put it all back' : 'Let it drop'}</button>
            <button type="button" onClick={() => world.current?.shake()}>Shake</button>
            <button type="button" onClick={turnGravity}>{PULLS[pull].label}</button>
          </div>
        )}
      </div>

      <dialog ref={paper} aria-label={reading?.title} onClick={(e) => e.target === e.currentTarget && paper.current?.close()}>
        {reading && (
          <div>
            <h2>{reading.title}</h2>
            <p className="detail">{reading.detail}</p>
            {reading.text.map((t) => <p key={t}>{t}</p>)}
            <LinkRow links={reading.links} />
            <button type="button" onClick={() => paper.current?.close()}>Close</button>
          </div>
        )}
      </dialog>
    </div>
  );
};

export default Loose;

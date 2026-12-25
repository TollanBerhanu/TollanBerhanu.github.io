import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { education, email, intro, jobs, links, projects, skills } from '@/content/profile';
import type { Stop } from '@/content/roadTrip';
import { HOURS, Landscape, Postcard, type Hour } from '@/lib/postcard';
import { ProjectArt } from './home-art';
import './home.css';

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The page opens at the visitor's own time of day. */
const hourNow = (): Hour => {
  const h = new Date().getHours();
  if (h >= 5 && h < 10) return 'dawn';
  if (h >= 10 && h < 17) return 'day';
  return h >= 17 && h < 20 ? 'sunset' : 'night';
};

const Scene = ({ id }: { id: Stop['id'] }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const card = new Postcard(canvas.current!, isStill(), id);
    return () => card.destroy();
  }, [id]);
  return <canvas ref={canvas} aria-hidden="true" />;
};

const Hero = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const land = useRef<Landscape>();
  const [hour, setHour] = useState(hourNow);
  const first = useRef(hour);

  useEffect(() => {
    land.current = new Landscape(canvas.current!, isStill(), first.current);
    return () => land.current?.destroy();
  }, []);
  useEffect(() => land.current?.setHour(hour), [hour]);

  return (
    <header className={`top ${hour}`}>
      <canvas ref={canvas} aria-hidden="true" onClick={() => land.current?.hop()} />
      <nav aria-label="Sections">
        <a href="#work">Work</a>
        <a href="#projects">Projects</a>
        <a href="#skills">Skills</a>
        <a href="#contact">Contact</a>
      </nav>
      <div className="hello">
        <h1>Tollan<br />Berhanu</h1>
        <p>{intro}</p>
        <p className="go">
          <a className="button" href={links.resume}>Résumé (PDF)</a>
          <a href={links.github}>GitHub</a>
          <a href={links.linkedin}>LinkedIn</a>
          <a href={`mailto:${email}`}>Email</a>
        </p>
      </div>
      <div className="hours" role="group" aria-label="Time of day in the picture">
        {HOURS.map((h) => <button key={h} type="button" aria-pressed={h === hour} onClick={() => setHour(h)}>{h[0].toUpperCase() + h.slice(1)}</button>)}
      </div>
    </header>
  );
};

/** The main page: a drawn scene and a short story for every place, with the full résumé points one click away. */
const Home = () => (
  <div className="home">
    <Hero />
    <main>
      <section id="work">
        <h2>Where I’ve worked</h2>
        {jobs.map((job) => (
          <article key={job.company} className="place">
            <Scene id={job.scene} />
            <div>
              <h3>{job.company}</h3>
              <p className="detail">{job.role}<br />{job.when}, {job.where}</p>
              <p>{job.story}</p>
              {job.points.length > 1 && (
                <details>
                  <summary>More about this job</summary>
                  {job.points.map((point) => <p key={point}>{point}</p>)}
                </details>
              )}
            </div>
          </article>
        ))}
      </section>

      <section id="school">
        <h2>Where I studied</h2>
        <article className="place">
          <Scene id="jimma" />
          <div>
            {education.map((school) => (
              <div key={school.title} className="school">
                <h3>{school.title}</h3>
                <p className="detail">{school.detail}</p>
                <p>{school.about}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section id="projects">
        <h2>Projects and publications</h2>
        <div className="works">
          {projects.map((p, i) => (
            <article key={p.title}>
              <ProjectArt index={i} />
              <h3>{p.href ? <a href={p.href}>{p.name}</a> : p.name}</h3>
              <p className="detail">{p.detail}</p>
              <p>{p.about}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="skills">
        <h2>Skills I pack</h2>
        {skills.map(([group, list]) => (
          <div key={group} className="shelf">
            <h3>{group}</h3>
            <ul>{list.split(', ').map((skill) => <li key={skill}>{skill}</li>)}</ul>
          </div>
        ))}
      </section>
    </main>

    <footer id="contact">
      <Scene id="next" />
      <div>
        <h2>What’s next?</h2>
        <a className="mail" href={`mailto:${email}`}>{email}</a>
        <p className="go">
          <a href={links.linkedin}>LinkedIn</a>
          <a href={links.github}>GitHub</a>
          <a href={links.scholar}>Google Scholar</a>
          <a href={links.orcid}>ORCID</a>
          <Link to="/road-trip">Drive the minibus yourself</Link>
        </p>
      </div>
    </footer>
  </div>
);

export default Home;

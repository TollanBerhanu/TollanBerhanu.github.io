import { useCallback, useEffect, useState } from 'react';
import LinkRow from '@/components/LinkRow';
import SandTable from '@/components/SandTable';
import { education, email, intro, jobs, links, projects, skills, type Project } from '@/content/profile';
import { lightOf, PLACES, type Place } from '@/lib/places';
import { hourNow } from '@/lib/postcard';
import './sand.css';

const SECTIONS = ['Experience', 'Projects', 'Education', 'Skills', 'Contact'].map((label) => ({ label, id: label.toLowerCase() }));

const Entry = ({ title, detail, about, links, href }: Project & { href?: string }) => (
  <article className="entry">
    <h3>{href ? <a href={href}>{title}</a> : title}</h3>
    <p className="detail">{detail}</p>
    <p>{about}</p>
    <LinkRow links={links} />
  </article>
);

/** On phones the résumé covers the screen, so there's a gap to see each picture through. */
const Gap = () => <div className="gap" aria-hidden="true" />;

/** The résumé, next to a sand picture of whichever place you're reading about. */
const Sand = () => {
  const [hour] = useState(hourNow);
  const [place, setPlace] = useState<Place>('home');
  const [current, setCurrent] = useState('');
  const light = lightOf(place, hour);

  // The picture and the marked section follow the reader.
  useEffect(() => {
    const watch = (selector: string, margin: string, pick: (element: HTMLElement) => void) => {
      const observer = new IntersectionObserver((entries) => {
        const seen = entries.filter((e) => e.isIntersecting);
        if (seen.length) pick(seen[seen.length - 1].target as HTMLElement);
      }, { rootMargin: margin });
      document.querySelectorAll(selector).forEach((e) => observer.observe(e));
      return () => observer.disconnect();
    };
    const stops = [
      watch('[data-place]', '-48% 0px -48% 0px', (e) => setPlace(e.dataset.place as Place)),
      watch('.sandy section, .hero', '-25% 0px -70% 0px', (e) => setCurrent(e.id)),
    ];
    return () => stops.forEach((stop) => stop());
  }, []);

  const next = useCallback(() => setPlace((p) => PLACES[(PLACES.indexOf(p) + 1) % PLACES.length]), []);

  return (
    <div className={`sandy${light.night > 0.1 ? ' late' : ''}`} style={{ '--top': light.top, '--bottom': light.bottom } as React.CSSProperties}>
      <SandTable place={place} hour={hour} onNext={next} />
      <main>
        <section className="hero" data-place="home">
          <h1 data-solid>Tollan<br />Berhanu</h1>
          <div>
            <p className="intro">{intro}</p>
            <div className="links">
              <a href={links.resume}>Résumé</a>
              <a href={links.github}>GitHub</a>
              <a href={links.linkedin}>LinkedIn</a>
              <a href="#contact">Contact</a>
            </div>
          </div>
        </section>

        <div className="paper">
          <nav aria-label="Sections">
            {SECTIONS.map(({ id, label }) => <a key={id} href={`#${id}`} aria-current={current === id || undefined}>{label}</a>)}
          </nav>

          <section id="experience">
            <h2>Experience</h2>
            {jobs.map((job) => (
              <div key={job.company} data-place={job.scene}>
                <Gap />
                <article className="entry">
                  <h3>{job.company}</h3>
                  <p className="detail">{job.role}, {job.when}, {job.where}</p>
                  <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
                  <LinkRow links={job.links} />
                </article>
              </div>
            ))}
          </section>

          <section id="projects" data-place="lab">
            <h2>Projects and publications</h2>
            {projects.map((p) => <Entry key={p.title} {...p} href={p.links?.[0][1]} />)}
          </section>

          <div data-place="jimma">
            <Gap />
            <section id="education">
              <h2>Education</h2>
              {education.map((p) => <Entry key={p.title} {...p} />)}
            </section>
            <section id="skills">
              <h2>Skills</h2>
              <dl>{skills.map(([group, list]) => <div key={group}><dt>{group}</dt><dd>{list}</dd></div>)}</dl>
            </section>
          </div>
        </div>

        <section id="contact" className="ending" data-place="next">
          <h2>What’s next?</h2>
          <p><a className="mail" href={`mailto:${email}`}>{email}</a></p>
          <div className="links">
            <a href={links.github}>GitHub</a>
            <a href={links.linkedin}>LinkedIn</a>
            <a href={links.scholar}>Google Scholar</a>
            <a href={links.orcid}>ORCID</a>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Sand;

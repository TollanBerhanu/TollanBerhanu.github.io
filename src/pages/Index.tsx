import { useEffect, useState } from 'react';
import Playground from '@/components/Playground';
import { education, email, intro, jobs, links, projects, skills, type Project } from '@/content/profile';

const SECTIONS = ['Experience', 'Projects', 'Education', 'Skills', 'Contact'].map((label) => ({ label, id: label.toLowerCase() }));

const Entry = ({ title, detail, about, href }: Project) => (
  <article className="entry">
    <h3>{href ? <a href={href}>{title}</a> : title}</h3>
    <p className="detail">{detail}</p>
    <p>{about}</p>
  </article>
);

/** Links to each section. They stay at the top while you read and mark where you are. */
const Sections = () => {
  const [current, setCurrent] = useState('');

  useEffect(() => {
    const seen = new Set<string>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
      setCurrent(SECTIONS.map((s) => s.id).filter((id) => seen.has(id)).pop() ?? '');
    }, { rootMargin: '-25% 0px -70% 0px' });
    SECTIONS.forEach(({ id }) => observer.observe(document.getElementById(id)!));
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Sections">
      {SECTIONS.map(({ id, label }) => (
        <a key={id} href={`#${id}`} aria-current={current === id || undefined}>{label}</a>
      ))}
    </nav>
  );
};

/** `data-solid` marks text that the dots can't pass through. The sheet simply lies on top of them. */
const Index = () => (
  <>
    <Playground />
    <main>
      <section className="hero">
        <h1 data-solid>Tollan<br />Berhanu</h1>
        <div data-solid>
          <p className="intro">{intro}</p>
          <div className="links">
            <a href={links.resume}>Résumé</a>
            <a href={links.github}>GitHub</a>
            <a href={links.linkedin}>LinkedIn</a>
            <a href="#contact">Contact</a>
          </div>
        </div>
      </section>

      <div className="sheet">
        <Sections />

        <section id="experience">
          <h2>Experience</h2>
          {jobs.map((job) => (
            <article className="entry" key={job.company}>
              <h3>{job.company}</h3>
              <p className="detail"><b>{job.role}</b> <span>{job.when}, {job.where}</span></p>
              <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
            </article>
          ))}
        </section>

        <section id="projects">
          <h2>Projects and publications</h2>
          {projects.map((p) => <Entry key={p.title} {...p} />)}
        </section>

        <section id="education">
          <h2>Education</h2>
          {education.map((p) => <Entry key={p.title} {...p} />)}
        </section>

        <section id="skills">
          <h2>Skills</h2>
          <dl>{skills.map(([group, list]) => <div key={group}><dt>{group}</dt><dd>{list}</dd></div>)}</dl>
        </section>
      </div>

      <section id="contact" className="contact">
        <div data-solid>
          <h2 className="sr-only">Contact</h2>
          <p><a className="mail" href={`mailto:${email}`}>{email}</a></p>
          <div className="links">
            <a href={links.github}>GitHub</a>
            <a href={links.linkedin}>LinkedIn</a>
            <a href={links.scholar}>Google Scholar</a>
            <a href={links.orcid}>ORCID</a>
          </div>
        </div>
      </section>
    </main>
  </>
);

export default Index;

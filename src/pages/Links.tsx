import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Playground from '@/components/Playground';
import { email, links } from '@/content/profile';

const items: [string, string, string][] = [
  ['Résumé', links.resume, 'PDF'],
  ['LinkedIn', links.linkedin, 'Connect with me'],
  ['GitHub', links.github, 'My code'],
  ['Google Scholar', links.scholar, 'My papers and citations'],
  ['ORCID', links.orcid, 'My publication record'],
  ['LeetCode', links.leetcode, 'Practice problems'],
  ['Email', `mailto:${email}`, email],
];

const Links = () => {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Tollan Berhanu | Links';
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <>
      <Playground />
      <main className="short">
        <h1 data-solid>Tollan</h1>
        <ul className="list" data-solid>
          {items.map(([label, href, note]) => (
            <li key={label}><a href={href}>{label}</a> <span>{note}</span></li>
          ))}
          <li><Link to="/">Home</Link> <span>My full site</span></li>
        </ul>
      </main>
    </>
  );
};

export default Links;

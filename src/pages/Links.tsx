import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Land from '@/components/Land';
import { email, links } from '@/content/profile';
import { Icon, Tile } from '@/flavors/icons';
import { hourNow } from '@/lib/postcard';
import './home.css';
import './links.css';

const items: [name: string, href: string, note: string, ground: string, art: ReactNode][] = [
  ['Résumé', links.resume, 'PDF', '#e8503f', <>
    <path d="M10 7h17l6 6v23H10z" fill="#fff6e4" /><path d="m27 7 6 6h-6z" fill="#d9c7a4" /><path d="M15 18h13M15 23h13M15 28h8" stroke="#8a8fa8" strokeWidth="2.2" />
  </>],
  ['LinkedIn', links.linkedin, 'Connect with me', '#1e6fd0', <>
    <circle cx="28" cy="16" r="5" fill="#ffcf4d" /><path d="M19 36q0-13 9-13t9 13z" fill="#ffcf4d" /><circle cx="15" cy="14" r="6" fill="#fff" /><path d="M4 36q0-14 11-14t11 14z" fill="#fff" />
  </>],
  ['GitHub', links.github, 'My code', '#1c2440', <>
    <path d="M5 9h32v24H5z" fill="#33427f" /><path d="M5 9h32v5H5z" fill="#8fb0ff" /><path d="m16 19-5 4.5 5 4.500M26 19l5 4.5-5 4.500M22.5 18l-3 11" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </>],
  ['Google Scholar', links.scholar, 'My papers and citations', '#3fae79', <>
    <path d="M12 20v9q9 6 18 0v-9z" fill="#fff6e4" /><path d="m21 9 18 9-18 9-18-9z" fill="#141a35" /><path d="M35 20v10" stroke="#ffcf4d" strokeWidth="2.2" /><circle cx="35" cy="31" r="2.4" fill="#ffcf4d" />
  </>],
  ['ORCID', links.orcid, 'My publication record', '#a3557f', <>
    <path d="M8 6h20l6 6v24H8z" fill="#7b3a5e" transform="translate(2 1)" /><path d="M8 7h22v28H8z" fill="#fff6e4" /><path d="M8 7h5v28H8z" fill="#ffcf4d" /><path d="M17 14h9M17 19h9M17 24h6" stroke="#a3557f" strokeWidth="2.2" />
  </>],
  ['LeetCode', links.leetcode, 'Practice problems', '#ff9d5c', <>
    <path d="M7 14h9q-3-7 4-7t4 7h9v8q7-3 7 3.500T33 29v7H7z" fill="#fff" /><path d="M7 30h26v6H7z" fill="#ffe0c4" /><path d="m13 24 4 4 8-9" fill="none" stroke="#e8503f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </>],
  ['Email', `mailto:${email}`, email, '#ffcf4d', <>
    <path d="M5 11h32v21H5z" fill="#fff" /><path d="m5 11 16 13 16-13" fill="none" stroke="#e8503f" strokeWidth="2.6" strokeLinejoin="round" /><path d="m5 32 11-11M37 32 26 21" stroke="#d9d3c4" strokeWidth="1.6" />
  </>],
];

/** Every profile on one page. Nothing on the site links here; it's for sharing. */
const Links = () => {
  const [hour] = useState(hourNow);
  useEffect(() => {
    const previous = document.title;
    document.title = 'Tollan Berhanu | Links';
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="home">
      <main className={`top cards ${hour}`}>
        <Land hour={hour} />
        <h1>Tollan Berhanu</h1>
        <p>Software engineer. Find me here.</p>
        <ul>
          {items.map(([name, href, note, ground, art]) => (
            <li key={name}><a href={href}><Tile ground={ground}>{art}</Tile><span><b>{name}</b>{note}</span></a></li>
          ))}
          <li><Link to="/"><Icon of="Home" /><span><b>Home</b>My full site</span></Link></li>
        </ul>
      </main>
    </div>
  );
};

export default Links;

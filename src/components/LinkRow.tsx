import type { LinkTo } from '@/content/profile';

/** Where to read more, or nothing when there is nowhere. */
const LinkRow = ({ links }: { links?: LinkTo[] }) => links && (
  <p className="links">{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</p>
);

export default LinkRow;

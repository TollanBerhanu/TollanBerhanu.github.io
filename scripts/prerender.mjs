// Runs after `vite build`. Saves every page as its own HTML file with the text already in it, so that each address
// works on GitHub Pages, and link previews, search engines and résumé screeners can read it without running any code.
import fs from 'node:fs';
import { build } from 'vite';

const SITE = 'https://tollanberhanu.github.io';
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Pages ask the browser a few things while they draw. Here it's always midday, on a computer, with motion allowed.
globalThis.window = { matchMedia: () => ({ matches: false }) };
Date.prototype.getHours = () => 12;

process.env.NODE_ENV = 'production';
const code = 'node_modules/.prerender';
await build({ build: { ssr: 'src/prerender.tsx', outDir: code, emptyOutDir: true, copyPublicDir: false }, logLevel: 'warn' });
const { render, pages, lost, skyScript } = await import(`../${code}/prerender.js`);
const template = fs.readFileSync('dist/index.html', 'utf8');

const head = ({ title, description }, path) => {
  const url = `${SITE}${path === '/' ? '/' : `${path}/`}`;
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    ...(path ? [
      `<link rel="canonical" href="${url}" />`,
      '<meta property="og:type" content="website" />',
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:title" content="${escape(title)}" />`,
      `<meta property="og:description" content="${escape(description)}" />`,
      `<meta property="og:image" content="${SITE}/share.png" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
      '<meta name="twitter:card" content="summary_large_image" />',
    ] : ['<meta name="robots" content="noindex" />']),
  ].join('\n    ');
};

// A flavor is for playing with, and it changes as soon as its code runs. So browsers clear this text before it shows.
const flavorScript = 'document.getElementById("root").replaceChildren()';
const flavorNote = '<noscript><p>This page needs JavaScript. You can read about my work on <a href="/">the homepage</a>.</p></noscript>';

const save = async (file, path, info, address = path) => {
  const text = await render(address);
  const flavor = text.includes('class="flavors"') && path !== '/';
  const html = template
    .replace('<!--page-->', () => head(info, path))
    .replace('<div id="root"></div>', () => `<div id="root">${text}</div>\n    <script>${flavor ? flavorScript : skyScript}</script>${flavor ? `\n    ${flavorNote}` : ''}`);
  fs.mkdirSync(file.replace(/[^/]*$/, ''), { recursive: true });
  fs.writeFileSync(file, html);
  console.log(`${file}  ${(html.length / 1024).toFixed(1)} kB`);
};

for (const [path, info] of Object.entries(pages)) await save(`dist${path === '/' ? '' : path}/index.html`, path, info);
await save('dist/404.html', null, lost, '/no-such-page');

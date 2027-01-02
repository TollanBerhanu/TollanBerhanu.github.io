import { Writable } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Pages } from './App';
import { hourNow } from './lib/postcard';

export { lost, pages } from './content/pages';

/** The page at an address, as HTML. Used when building, by scripts/prerender.mjs. */
export const render = (path: string) => new Promise<string>((done, fail) => {
  let html = '';
  const out = new Writable({
    write(chunk, _, next) {
      html += chunk;
      next();
    },
    final(next) {
      done(html);
      next();
    },
  });
  const stream = renderToPipeableStream(<StaticRouter location={path}><Pages /></StaticRouter>, {
    // In one piece, with nothing left for a script to put in place.
    progressiveChunkSize: Infinity,
    onAllReady: () => stream.pipe(out),
    onError: fail,
  });
});

const setSky = (hour: string) => {
  const top = document.querySelector('.home .top');
  top?.classList.replace('day', hour);
  top?.querySelectorAll('.hours button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent?.toLowerCase() === hour)));
};

/** The saved pages are drawn at midday. This puts the visitor's own hour in before anything shows. */
export const skyScript = `(${setSky})((${hourNow})())`;

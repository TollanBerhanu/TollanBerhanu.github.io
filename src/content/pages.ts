// The title and description of each page: what search results, link previews and browser tabs show.

export interface PageInfo {
  title: string;
  description: string;
}

export const pages: Record<string, PageInfo> = {
  '/': {
    title: 'Tollan Berhanu, software engineer',
    description: 'Tollan Berhanu is a software engineer who works mostly on AI agents. Experience at Uber, Idaho National Laboratory, the University of Idaho and SingularityNET.',
  },
  '/links': {
    title: 'Tollan Berhanu | Links',
    description: 'My résumé, LinkedIn, GitHub, Google Scholar, ORCID, LeetCode and email, all on one page.',
  },
  '/flashlight': {
    title: 'Tollan Berhanu | Flashlight',
    description: 'My résumé in a dark room. You have a flashlight, and thirteen things are hiding.',
  },
  '/road-trip': {
    title: 'Tollan Berhanu | Road trip',
    description: 'Drive a minibus through my last eight years, from Jimma to Sunnyvale.',
  },
  '/loose': {
    title: 'Tollan Berhanu | Loose',
    description: 'My homepage, if nobody had glued it down. Everything falls, and you can throw it.',
  },
  '/break-in': {
    title: 'Tollan Berhanu | Break in',
    description: 'A robot is on its way to the water plant. Cut the right cables and it opens one of my projects.',
  },
  '/sand': {
    title: 'Tollan Berhanu | Sand',
    description: 'My résumé, next to every place I’ve worked, drawn in sand.',
  },
};

export const lost: PageInfo = { title: 'Tollan Berhanu | Page not found', description: 'There’s no page at this address.' };

/** The address without the slash at the end. /links/ and /links are the same page. */
export const pathOf = (pathname: string) => pathname.replace(/(.)\/+$/, '$1');

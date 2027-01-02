import { Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { lost, pages, pathOf } from './content/pages';
import Flavors from './flavors/Flavors';
import { flavors } from './flavors/list';
import Links from './pages/Links';
import NotFound from './pages/NotFound';

/** Names the tab and finds the right place on the page. It waits with the page, so the place is there by then. */
const Arrive = () => {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    document.title = (pages[pathOf(pathname)] ?? lost).title;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    // Someone may have started reading before the page's code was here.
    else if (!first.current) window.scrollTo({ top: 0, behavior: 'instant' });
    first.current = false;
    // Only for a new page. The browser looks after links within one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  return null;
};

export const Pages = () => (
  <>
    <Suspense>
      <Routes>
        {flavors.map(({ path, Page }) => <Route key={path} path={path} element={<Page />} />)}
        <Route path="/links" element={<Links />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Arrive />
    </Suspense>
    <Routes>{flavors.map(({ path }) => <Route key={path} path={path} element={<Flavors />} />)}</Routes>
  </>
);

const App = () => (
  <BrowserRouter>
    <Pages />
  </BrowserRouter>
);

export default App;

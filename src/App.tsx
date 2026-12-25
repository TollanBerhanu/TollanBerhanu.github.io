import { Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Flavors from './flavors/Flavors';
import { flavors } from './flavors/list';
import Links from './pages/Links';
import NotFound from './pages/NotFound';

export const Pages = () => (
  <>
    <Suspense>
      <Routes>
        {flavors.map(({ path, Page }) => <Route key={path} path={path} element={<Page />} />)}
        <Route path="/links" element={<Links />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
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

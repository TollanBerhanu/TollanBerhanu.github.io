import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Index from './pages/Index';
import Links from './pages/Links';
import NotFound from './pages/NotFound';

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/links" element={<Links />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
);

export default App;

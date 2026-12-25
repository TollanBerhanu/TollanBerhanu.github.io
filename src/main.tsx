import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const redirectPath = sessionStorage.getItem('gh_redirect');
if (redirectPath) {
	sessionStorage.removeItem('gh_redirect');
	window.history.replaceState(null, '', redirectPath);
}

createRoot(document.getElementById('root')!).render(<App />);

// After an update, a page that was already open asks for files that may be gone. Loading it again gets the new ones.
window.addEventListener('vite:preloadError', (e) => {
  const last = Number(sessionStorage.getItem('reloaded-at'));
  if (Date.now() - last < 20000) return;
  e.preventDefault();
  sessionStorage.setItem('reloaded-at', String(Date.now()));
  window.location.reload();
});

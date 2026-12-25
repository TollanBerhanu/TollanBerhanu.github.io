import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from './icons';
import { flavors } from './list';
import './flavors.css';

/** The button that switches between flavors. Escape goes back to the main page. */
const Flavors = () => {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // An open card takes the first Escape.
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return;
      if (open) {
        setOpen(false);
        button.current?.focus();
      } else if (pathname !== '/') navigate('/');
    };
    const onDown = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open, pathname, navigate]);

  return (
    <div ref={box} className="flavors">
      <button ref={button} type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <circle cx="5" cy="5" r="4" fill="#ff5533" /><circle cx="13" cy="5" r="4" fill="#ffd400" />
          <circle cx="5" cy="13" r="4" fill="#3fbf7f" /><circle cx="13" cy="13" r="4" fill="#6f86ff" />
        </svg>
        Flavors
      </button>
      {open && (
        <nav aria-label="Flavors">
          {flavors.map((f) => (
            <Link key={f.path} to={f.path} aria-current={pathname === f.path ? 'page' : undefined} onClick={() => setOpen(false)}>
              <Icon of={f.name} />
              <span><b>{f.name}</b>{f.about}</span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
};

export default Flavors;

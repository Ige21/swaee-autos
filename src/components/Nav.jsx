import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { sound } from '../audio/engine';
import { scrollToId } from '../lib/scroll';
import { waUrl } from '../lib/whatsapp';
import { WhatsAppIcon } from './Icons.jsx';
import './Nav.css';

const SECTION_LINKS = [
  { label: 'What we do', id: 'services' },
  { label: 'The lot', id: 'lot' },
  { label: 'Sourcing', id: 'source' },
  { label: 'Find my car', id: 'finder' },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const soundOn = useSyncExternalStore(sound.subscribe, () => sound.enabled);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goTo = (id) => {
    setOpen(false);
    if (pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollToId(id), 500);
    } else scrollToId(id);
  };

  const toggleSound = () => {
    sound.unlock();
    sound.toggle();
    if (!soundOn) sound.rev(0.6);
  };

  return (
    <>
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <Link to="/" className="logo nav-logo" onClick={() => setOpen(false)}>
          sw<b>aa</b>e autos
        </Link>

        <ul className="nav-links">
          <li>
            <NavLink to="/showroom" className="nav-showroom">
              Showroom
            </NavLink>
          </li>
          {SECTION_LINKS.map((l) => (
            <li key={l.id}>
              <button onClick={() => goTo(l.id)}>{l.label}</button>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <button className={`sound-btn ${soundOn ? 'on' : ''}`} onClick={toggleSound} aria-label={soundOn ? 'Mute sound' : 'Turn sound on'}>
            <span /><span /><span /><span />
          </button>
          <a className="pill nav-chat" href={waUrl()} target="_blank" rel="noreferrer">
            <WhatsAppIcon />
            <span>Chat us</span>
          </a>
          <button className={`burger ${open ? 'open' : ''}`} onClick={() => setOpen((o) => !o)} aria-label="Menu">
            <i /><i />
          </button>
        </div>
      </nav>

      <div className={`mobile-menu ${open ? 'open' : ''}`}>
        <Link to="/showroom" onClick={() => setOpen(false)}>
          Showroom
        </Link>
        {SECTION_LINKS.map((l) => (
          <button key={l.id} onClick={() => goTo(l.id)}>
            {l.label}
          </button>
        ))}
      </div>
    </>
  );
}

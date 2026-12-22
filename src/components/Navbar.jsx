import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import useBrowserColor from '../hooks/useBrowserColor';
import signature from '../assets/sign samuelbagin-white.png';
import '../landing/home.css';
import './site-navbar.css';

export default function Navbar() {
  const [docked, setDocked] = useState(() => window.scrollY > 24);

  // Paper at the top. Once docked, the bar's own colour, which also suits the dark footer.
  useBrowserColor(docked ? '#3e3d3c' : '#f3f1ec');

  useEffect(() => {
    const updateDocked = () => setDocked(window.scrollY > 24);
    updateDocked();
    window.addEventListener('scroll', updateDocked, { passive: true });
    return () => window.removeEventListener('scroll', updateDocked);
  }, []);

  return (
    <>
      <span className="site-top" id="home-top" aria-hidden="true" />
      <header className={`home-nav site-navbar${docked ? ' docked' : ''}`}>
        <Link to="/" className="home-brand" aria-label="Samuel Bagin home">
          <img src={signature} width="1976" height="339" alt="" />
        </Link>
        <nav aria-label="Main navigation">
          <NavLink to="/portfolio" data-label="Portfolio">Portfolio</NavLink>
          <NavLink to="/skills" data-label="Skills">Skills</NavLink>
          <NavLink className="home-pill" to="/contact" data-label="Contact">Contact</NavLink>
        </nav>
      </header>
    </>
  );
}

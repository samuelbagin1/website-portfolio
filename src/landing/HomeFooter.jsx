import { Link } from 'react-router-dom';
import { FaGithub, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react';
import signature from '../assets/sign samuelbagin-white.png';
import EaglePanorama from './EaglePanorama';
import './footer.css';

const portfolio = [
  ['Development', '/portfolio/develop'],
  ['Photography', '/portfolio/photo'],
  ['Videography', '/portfolio/video'],
  ['Graphic design', '/portfolio/graphic'],
];

const socials = [
  { label: 'GitHub', href: 'https://github.com/samuelbagin1', Icon: FaGithub },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/samuel-bag%C3%ADn/', Icon: FaLinkedin },
  { label: 'Instagram', href: 'https://www.instagram.com/samuelbagin/', Icon: FaInstagram },
  { label: 'X', href: 'https://x.com/samuelbagin', Icon: FaXTwitter },
];

export default function HomeFooter() {
  return (
    <footer className="home-footer">
      <EaglePanorama />
      <div className="home-footer-inner">
        <div className="home-footer-grid">
          <div className="home-footer-brand" data-home-reveal>
            <Link to="/" aria-label="Samuel Bagin home">
              <img src={signature} alt="" width="1976" height="339" loading="lazy" />
            </Link>
            <p>Capture. Create. Code.</p>
          </div>
          <nav aria-labelledby="home-footer-portfolio" data-home-reveal>
            <h2 id="home-footer-portfolio">Portfolio</h2>
            <ul>
              {portfolio.map(([label, href]) => (
                <li key={href}><Link to={href}>{label}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="home-footer-connect" data-home-reveal>
            <h2 id="home-footer-connect">Connect</h2>
            <ul>
              <li><Link to="/contact"><ArrowUpRight aria-hidden="true" />Contact me</Link></li>
              <li><a href="mailto:samuel.bagin1@gmail.com"><Mail aria-hidden="true" />Email</a></li>
              {socials.map(({ label, href, Icon }) => (
                <li key={href}><a href={href}><Icon aria-hidden="true" />{label}</a></li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="home-footer-base" data-home-reveal>
          <span>© {new Date().getFullYear()} Samuel Bagin</span>
          <a href="#home-top">Back to top <ArrowUp aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}

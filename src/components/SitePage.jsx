import Navbar from './Navbar';
import Footer from './Footer';
import '../design-system/tokens.css';
import './editorial.css';

export default function SitePage({ seo, children }) {
  return (
    <div className="samuelbagin editorial-page">
      {seo}
      <Navbar />
      <main className="editorial-main">{children}</main>
      <Footer />
    </div>
  );
}

export function PageIntro({ label, title, children }) {
  return (
    <header className="editorial-intro">
      <div>
        {label && <p className="editorial-label">{label}</p>}
        <h1>{title}</h1>
      </div>
      {children && <div className="editorial-lead">{children}</div>}
    </header>
  );
}

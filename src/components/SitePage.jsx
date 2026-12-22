import { lazy, Suspense } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import '../design-system/tokens.css';
import './editorial.css';

const DataSwitch = process.env.NODE_ENV === 'development' && lazy(() => import('../dev/DataSwitch'));

export default function SitePage({ seo, children }) {
  return (
    <div className="samuelbagin editorial-page">
      {seo}
      <Navbar />
      <main className="editorial-main">{children}</main>
      <Footer />
      {DataSwitch && <Suspense fallback={null}><DataSwitch /></Suspense>}
    </div>
  );
}

export function PageIntro({ label, title, children }) {
  return (
    <header className="editorial-intro">
      <div>
        {label && <p className="editorial-label">{label}</p>}
        <h1 dir="auto">{title}</h1>
      </div>
      {children && <div className="editorial-lead">{children}</div>}
    </header>
  );
}
